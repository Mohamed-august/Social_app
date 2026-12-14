import { random } from "../../utils/email/createOtp";
import { userModel } from "../../db/models/user.model";
import type { loginData, signupData } from "./user.validation";
import { sendEmail } from "../../utils/email/sendEmail";
import { emailTemplate } from "../../utils/email/emailTemplate";
import { compareHash, createHash } from "../../utils/security/hash";

import {
    attemptsBlockCountKey,
    attemptsBlockKey,
    attemptsKey,
    confirmEmailKey,
    resendOtpKey,
    userPrefixKey,
    userSessionJwtIdKey,
    userSessionJwtIdPrefixKey
} from "../../utils/redis.services";
import { redisClient } from "../../db/redis.connection";
import { BadRequestException, NotFoundException } from "../../utils/error.handle";
import { UserRepo } from "../../db/repo/user.repo";
import jwt from "jsonwebtoken";
import { FriendRequestEnum, GenderEnum, ProviderEnum, type HUser } from "./user.types";
import { ACCESS_TOKEN_SECRET, CLIENT_ID, FACEBOOK_APP_ID, FACEBOOK_APP_SECRET, REFRESH_TOKEN_SECRET } from "../../config/config";
import { OAuth2Client } from "google-auth-library";
import { decodeToken, TokenEnum } from "../../middlewares/auth.middleware";
import type { Types } from "mongoose";
import s3Services from "../../utils/aws/s3.services";
import { friendRequestModel } from "../../db/models/friendRequest.model";

const googleClient = new OAuth2Client();

const calcBlockSecs = (count: number) => {
    const Block_Mins_Array = [5, 15, 60, 300, 1440];
    const index = Math.min(count, Block_Mins_Array.length);
    return (Block_Mins_Array[index - 1] ?? 5) * 60;
};

class UserService {
    private userRepo = new UserRepo();

    private async issueAuthTokens(user: HUser) {
        const jwtid = random();

        const accessToken = jwt.sign(
            {
                _id: user._id,
                email: user.email
            },
            ACCESS_TOKEN_SECRET,
            {
                expiresIn: "30M",
                jwtid
            }
        );

        const refreshToken = jwt.sign(
            {
                _id: user._id,
                email: user.email
            },
            REFRESH_TOKEN_SECRET,
            {
                expiresIn: "7d",
                jwtid
            }
        );

        await redisClient.set(userSessionJwtIdKey(user._id, jwtid), jwtid, {
            expiration: {
                type: "EX",
                value: 7 * 24 * 60 * 60
            }
        });

        return {
            data: {
                accessToken,
                refreshToken
            }
        };
    }

    async signupService(data: signupData) {
        const isExist = await this.userRepo.findOne({
            $or: [
                { email: data.email },
                { userName: data.userName }
            ]
        });

        if (isExist) {
            throw new BadRequestException("email or username already exists");
        }

        const otp = random(6);
        await sendEmail({
            to: data.email,
            subject: "confirm email",
            html: emailTemplate({ otp, subject: "confirm email" })
        });

        const user = await userModel.create({
            fullname: data.fullname,
            email: data.email,
            password: data.password,
            gender: data.gender,
            phone: data.phone,
            bio: data.bio,
            age: data.age,
            userName: data.userName,
        });

        const rediskey = confirmEmailKey(user._id);

        await redisClient.set(rediskey, await createHash(otp), {
            expiration: {
                type: "EX",
                value: 5 * 60
            }
        });

        await redisClient.set(resendOtpKey(user._id), 0, {
            expiration: {
                type: "EX",
                value: 60
            }
        });

        await redisClient.incr(attemptsKey(user._id));
        return {
            data: user
        };
    }

    async loginService({ identifier, password }: loginData) {
        const user = await this.userRepo.findOne({
            $or: [
                { email: identifier },
                { userName: identifier }
            ]
        });

        if (!user) {
            throw new BadRequestException("invalid credentials");
        }

        if ((user.provider !== undefined && user.provider > ProviderEnum.system) || !user.password) {
            throw new BadRequestException("use your provider");
        }

        const isMatch = await compareHash(password, user.password);
        if (!isMatch) {
            throw new BadRequestException("invalid credentials");
        }

        return this.issueAuthTokens(user);
    }

    async refreshToken({ authorization }: { authorization?: string | undefined }) {
        const { user, jti } = await decodeToken({ authorization, tokenType: TokenEnum.refresh });
        const accessToken = jwt.sign(
            { _id: user._id, email: user.email },
            ACCESS_TOKEN_SECRET,
            { expiresIn: "30M", jwtid: jti }
        );
        return { data: { accessToken } };
    }

    async googleLogin(token: string) {
        if (!token) {
            throw new BadRequestException("idToken is required");
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: CLIENT_ID
        });

        const userData = ticket.getPayload();
        console.log({ userData });

        if (!userData || !userData.email) {
            throw new BadRequestException("Invalid Google token");
        }

        const { email, name, picture } = userData;
        let user = await userModel.findOne({ email });

        if (user) {
            if (user.provider !== ProviderEnum.google) {
                throw new BadRequestException("use your provider");
            }
        } else {
            const nameParts = (name || email.split("@")[0] || "User").split(" ");
            const firstname = nameParts[0] || "User";
            const lastname = nameParts.slice(1).join(" ") || "User";
            user = await userModel.create({
                email,
                firstname,
                lastname,
                fullname: `${firstname} ${lastname}`,
                profileImage: picture || undefined,
                provider: ProviderEnum.google,
                confirmedAt: new Date(),
                gender: GenderEnum.male
            });
        }

        return this.issueAuthTokens(user);
    }

    async facebookLogin(accessToken: string) {
        if (!accessToken) {
            throw new BadRequestException("accessToken is required");
        }

        if (FACEBOOK_APP_ID && FACEBOOK_APP_SECRET) {
            const appToken = `${FACEBOOK_APP_ID}|${FACEBOOK_APP_SECRET}`;
            const debugRes = await fetch(
                `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${encodeURIComponent(appToken)}`
            );
            const debugBody = (await debugRes.json().catch(() => null)) as {
                data?: { is_valid?: boolean; app_id?: string };
            } | null;

            if (!debugRes.ok || !debugBody?.data?.is_valid || debugBody.data.app_id !== FACEBOOK_APP_ID) {
                throw new BadRequestException("Invalid Facebook token");
            }
        }

        const profileRes = await fetch(
            `https://graph.facebook.com/me?fields=id,name,first_name,last_name,email,picture.type(large)&access_token=${encodeURIComponent(accessToken)}`
        );
        const profile = (await profileRes.json().catch(() => null)) as {
            id?: string;
            name?: string;
            first_name?: string;
            last_name?: string;
            email?: string;
            picture?: { data?: { url?: string } };
        } | null;

        if (!profileRes.ok || !profile?.id || !profile.email) {
            throw new BadRequestException("Invalid Facebook token or email permission not granted");
        }

        let user = await userModel.findOne({ email: profile.email });

        if (user) {
            if (user.provider !== ProviderEnum.facebook) {
                throw new BadRequestException("use your provider");
            }
        } else {
            const nameParts = (profile.name || profile.email.split("@")[0] || "User").split(" ");
            const firstname = profile.first_name || nameParts[0] || "User";
            const lastname = profile.last_name || nameParts.slice(1).join(" ") || "User";
            user = await userModel.create({
                email: profile.email,
                firstname,
                lastname,
                profileImage: profile.picture?.data?.url,
                provider: ProviderEnum.facebook,
                confirmedAt: new Date(),
            });
        }

        return this.issueAuthTokens(user);
    }

    async confirmEmail(email: string, otp: string) {
        if (!email || !otp) {
            throw new BadRequestException("email and otp are required");
        }

        const user = await userModel.findOne({
            email,
            confirmedAt: {
                $exists: false
            }
        });

        if (!user) {
            throw new NotFoundException("user not found or already confirmed");
        }

        const isBlocked = await redisClient.get(attemptsBlockKey(user._id));

        if (isBlocked) {
            const blockedTTL = await redisClient.ttl(attemptsBlockKey(user._id));
            throw new BadRequestException(`try again after ${Math.ceil(blockedTTL / 60)} M`);
        }

        const hashedOtp = await redisClient.get(confirmEmailKey(user._id));

        if (!hashedOtp) {
            throw new BadRequestException("invalid or expired otp");
        }

        const isOtpCorrect = await compareHash(otp, hashedOtp);

        if (!isOtpCorrect) {
            const attempts = await redisClient.incr(attemptsKey(user._id));
            if (attempts >= 5) {
                const blockCount = await redisClient.incr(attemptsBlockCountKey(user._id));
                const blockSecs = calcBlockSecs(blockCount);
                await redisClient.set(attemptsKey(user._id), 0);
                await redisClient.set(attemptsBlockKey(user._id), 0, {
                    expiration: {
                        type: "EX",
                        value: blockSecs
                    }
                });
                await redisClient.del(attemptsKey(user._id));
                throw new BadRequestException(`try again after ${Math.ceil(blockSecs / 60)} M`);
            }
            throw new BadRequestException("invalid otp");
        }

        user.confirmedAt = new Date();
        await user.save();

        const userkeys = await redisClient.keys(`${userPrefixKey(user._id)}*`);
        if (userkeys.length) {
            await redisClient.del(userkeys);
        }

        return {
            data: {}
        };
    }

    async resendConfirmEmailOtp(email: string) {
        if (!email) {
            throw new BadRequestException("email is required");
        }

        const user = await userModel.findOne({
            email,
            confirmedAt: {
                $exists: false
            }
        });

        if (!user) {
            throw new NotFoundException("user not found or already confirmed");
        }

        const userId = user._id;
        const isBlocked = await redisClient.get(attemptsBlockKey(userId));
        if (isBlocked) {
            const blockedTTL = await redisClient.ttl(attemptsBlockKey(userId));
            throw new BadRequestException(`try again after ${Math.ceil(blockedTTL / 60)} M`);
        }

        const cannotResend = await redisClient.get(resendOtpKey(userId));
        if (cannotResend) {
            const resendTTL = await redisClient.ttl(resendOtpKey(userId));
            throw new BadRequestException(`wait ${resendTTL > 0 ? resendTTL : 60} seconds before requesting a new otp`);
        }

        const attempts = await redisClient.incr(attemptsKey(user._id));
        if (attempts >= 5) {
            const blockCount = await redisClient.incr(attemptsBlockCountKey(user._id));
            const blockSecs = calcBlockSecs(blockCount);
            await redisClient.set(attemptsBlockKey(user._id), 0, {
                expiration: {
                    type: "EX",
                    value: blockSecs
                }
            });
            await redisClient.del(attemptsKey(user._id));
            await redisClient.set(attemptsKey(user._id), 0);
            throw new BadRequestException(`try again after ${Math.ceil(blockSecs / 60)} M`);
        } else {
            await redisClient.set(resendOtpKey(user._id), 0, {
                expiration: {
                    type: "EX",
                    value: 60
                }
            });
        }

        const otp = random(6);
        await sendEmail({
            to: email,
            subject: "confirm email",
            html: emailTemplate({ otp, subject: "confirm email" })
        });

        const rediskey = confirmEmailKey(user._id);
        await redisClient.set(rediskey, await createHash(otp), {
            expiration: {
                type: "EX",
                value: 5 * 60
            }
        });

        return {
            data: {}
        };
    }

    async forgetPassSendOtp(email: string) {
        if (!email) {
            throw new BadRequestException("email is required");
        }

        const user = await userModel.findOne({ email });

        if (!user) {
            return { data: {} };
        }

        if (user.otp?.expireIn && new Date(user.otp.expireIn).getTime() > Date.now()) {
            return { data: {} };
        }

        const otp = random(6);

        user.otp = {
            code: await createHash(otp),
            expireIn: new Date(Date.now() + 5 * 60 * 1000)
        };
        await user.save();

        await sendEmail({
            to: email,
            subject: "forget password",
            html: emailTemplate({
                otp,
                subject: "forget password"
            })
        });

        return {
            data: {}
        };
    }

    async checkOtp(user: HUser, otp: string) {
        if (!user.otp || new Date(user.otp.expireIn).getTime() < Date.now()) {
            throw new NotFoundException("otp expired");
        }
        const isMatch = (user.otp.code === String(otp)) || (await compareHash(String(otp), user.otp.code).catch(() => false));
        if (!isMatch) {
            throw new BadRequestException("invalid otp");
        }
    }

    async resetPassword(email: string, otp: string, password: string) {
        const user = await userModel.findOne({ email });
        if (!user) {
            throw new NotFoundException("user not found");
        }

        await this.checkOtp(user, otp);
        user.password = password;
        user.otp = undefined;
        await user.save();

        return {
            data: {}
        };
    }

    async logout(userId: string | Types.ObjectId, jti: string) {
        const user = await userModel.findById(userId);
        if (!user) {
            throw new NotFoundException("user not found");
        }

        const sessionKeys = await redisClient.keys(`${userSessionJwtIdKey(user._id, jti)}*`);
        if (!sessionKeys || sessionKeys.length === 0) {
            throw new BadRequestException("already logged out");
        }

        const deletecount = await redisClient.del(sessionKeys);
        if (deletecount < 1) {
            throw new BadRequestException("already logged out");
        }

        return {
            data: {}
        };
    }

    async logoutFromAllDevices(userId: string | Types.ObjectId) {
        const user = await userModel.findById(userId);
        if (!user) {
            throw new NotFoundException("user not found");
        }

        const sessionKeys = await redisClient.keys(`${userSessionJwtIdPrefixKey(user._id)}*`);
        if (!sessionKeys || sessionKeys.length === 0) {
            throw new BadRequestException("already logged out");
        }

        const deletecount = await redisClient.del(sessionKeys);
        if (deletecount < 1) {
            throw new BadRequestException("already logged out");
        }

        return {
            data: {}
        };
    }

    async uploadProfileImage(user: HUser, file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException("image is required");
        }

        const previousImage = user.profileImage;
        const key = await s3Services.UploadFile({
            path: `users/${user._id}/profile`,
            file,
        });

        user.profileImage = key;
        await user.save();

        if (previousImage && !previousImage.startsWith("http") && !previousImage.startsWith("uploads") && !previousImage.startsWith("./")) {
            await s3Services.DeleteFile({ Key: previousImage }).catch(() => {});
        }

        return {
            data: {
                profileImage: key,
                url: s3Services.getFileUrl(key),
            },
        };
    }

    async uploadUserFiles(
        user: HUser,
        files: { image?: Express.Multer.File[]; images?: Express.Multer.File[] } | undefined
    ) {
        const imageFile = files?.image?.[0];
        const extraFiles = files?.images ?? [];

        if (!imageFile && !extraFiles.length) {
            throw new BadRequestException("at least one file is required");
        }

        let profileImage: string | undefined;
        let profileImageUrl: string | undefined;

        if (imageFile) {
            const uploadedProfile = await this.uploadProfileImage(user, imageFile);
            profileImage = uploadedProfile.data.profileImage;
            profileImageUrl = uploadedProfile.data.url;
        }

        const uploadedKeys = extraFiles.length
            ? await s3Services.UploadFiles({
                path: `users/${user._id}/files`,
                files: extraFiles,
            })
            : [];

        return {
            data: {
                ...(profileImage ? { profileImage, profileImageUrl } : {}),
                files: uploadedKeys.map((key) => ({
                    key,
                    url: s3Services.getFileUrl(key),
                })),
            },
        };
    }
    async presignerCreate(filename:string,contentType:string,userId:string|Types.ObjectId){
        const {key,url} = await s3Services.createPresignedURL({
            filename,
            ContentType:contentType,
            path:`presigned/${userId}/profileImage`,
        })
        return {
            data:{
                key,
                url
            }
        }
    }

    async sendFriendReq(from: Types.ObjectId, to: Types.ObjectId) {
        const user = await this.userRepo.findOne({
            _id: to
        })
        if (!user) {
            throw new NotFoundException("user not found")
        }
        const friendRequest = await friendRequestModel.create({
            from,
            to
        })
        return {
            data: {
                friendRequest
            }
        }
    }



    async listFriendRequests(userId: Types.ObjectId) {
        const friendRequests = await friendRequestModel.find({
            $or: [
                { to: userId },
                { from: userId }
            ],
            status: FriendRequestEnum.pending
        }, {
            populate: [
                {
                    path: "from",
                    match: {
                        _id: {
                            $ne: userId
                        }
                    }
                },
                {
                    path: "to",
                    match: {
                        _id: {
                            $ne: userId
                        }
                    }
                }
            ]
        })
        // const friends = friendRequests.map(req => {

        //     return req.to || req.from
        // })
        return {
            data: {
                friendRequests,
                // friends
            }
        }
    }


    async friendRequestResponse(userId: Types.ObjectId, friendReq: Types.ObjectId, status: FriendRequestEnum.accepted | FriendRequestEnum.rejected) {
        console.log({
            _id: friendReq,
            to: userId
        });

        const friendRequest = await friendRequestModel.findOne({
            _id: friendReq,
            to: userId
        })
        console.log({friendRequest});
        
        if (!friendRequest) {
            throw new NotFoundException()
        }
        if (friendRequest.status != FriendRequestEnum.pending) {
            throw new BadRequestException("friend request not pending")
        }
        friendRequest.status = status
        await friendRequest.save()
        return {
            data: {
                friendRequest
            }
        }

    }
}

export const userServices = new UserService();

export const signupService = (data: signupData) => userServices.signupService(data);
export const loginService = (data: loginData) => userServices.loginService(data);
export const refreshToken = (param: { authorization?: string | undefined }) => userServices.refreshToken(param);
export const googleLogin = (token: string) => userServices.googleLogin(token);
export const facebookLogin = (accessToken: string) => userServices.facebookLogin(accessToken);
export const confirmEmail = (email: string, otp: string) => userServices.confirmEmail(email, otp);
export const resendConfirmEmailOtp = (email: string) => userServices.resendConfirmEmailOtp(email);
export const forgetPassSendOtp = (email: string) => userServices.forgetPassSendOtp(email);
export const resetPassword = (email: string, otp: string, pass: string) => userServices.resetPassword(email, otp, pass);
export const checkOtp = (user: HUser, otp: string) => userServices.checkOtp(user, otp);
export const logout = (userId: string | Types.ObjectId, jti: string) => userServices.logout(userId, jti);
export const logoutFromAllDevices = (userId: string | Types.ObjectId) => userServices.logoutFromAllDevices(userId);
export const uploadProfileImage = (user: HUser, file: Express.Multer.File) => userServices.uploadProfileImage(user, file);
export const uploadUserFiles = (user: HUser, files: { image?: Express.Multer.File[]; images?: Express.Multer.File[] } | undefined) => userServices.uploadUserFiles(user, files);
export const presignerCreate = (filename:string,contentType:string,userId:string|Types.ObjectId) => userServices.presignerCreate(filename,contentType,userId);
export const sendFriendReq = (from: Types.ObjectId, to: Types.ObjectId) => userServices.sendFriendReq(from, to);
export const listFriendRequests = (userId: Types.ObjectId) => userServices.listFriendRequests(userId);
export const friendRequestResponse = (userId: Types.ObjectId, friendReq: Types.ObjectId, status: FriendRequestEnum.accepted | FriendRequestEnum.rejected) => userServices.friendRequestResponse(userId, friendReq, status);
