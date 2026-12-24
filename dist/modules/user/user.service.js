"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestResponse = exports.listFriendRequests = exports.sendFriendReq = exports.presignerCreate = exports.uploadUserFiles = exports.uploadProfileImage = exports.logoutFromAllDevices = exports.logout = exports.checkOtp = exports.resetPassword = exports.forgetPassSendOtp = exports.resendConfirmEmailOtp = exports.confirmEmail = exports.facebookLogin = exports.googleLogin = exports.refreshToken = exports.loginService = exports.signupService = exports.userServices = void 0;
const createOtp_1 = require("../../utils/email/createOtp");
const user_model_1 = require("../../db/models/user.model");
const sendEmail_1 = require("../../utils/email/sendEmail");
const emailTemplate_1 = require("../../utils/email/emailTemplate");
const hash_1 = require("../../utils/security/hash");
const redis_services_1 = require("../../utils/redis.services");
const redis_connection_1 = require("../../db/redis.connection");
const error_handle_1 = require("../../utils/error.handle");
const user_repo_1 = require("../../db/repo/user.repo");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_types_1 = require("./user.types");
const config_1 = require("../../config/config");
const google_auth_library_1 = require("google-auth-library");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const s3_services_1 = __importDefault(require("../../utils/aws/s3.services"));
const friendRequest_model_1 = require("../../db/models/friendRequest.model");
const googleClient = new google_auth_library_1.OAuth2Client();
const calcBlockSecs = (count) => {
    const Block_Mins_Array = [5, 15, 60, 300, 1440];
    const index = Math.min(count, Block_Mins_Array.length);
    return (Block_Mins_Array[index - 1] ?? 5) * 60;
};
class UserService {
    userRepo = new user_repo_1.UserRepo();
    async issueAuthTokens(user) {
        const jwtid = (0, createOtp_1.random)();
        const accessToken = jsonwebtoken_1.default.sign({
            _id: user._id,
            email: user.email,
        }, config_1.ACCESS_TOKEN_SECRET, {
            expiresIn: "30M",
            jwtid,
        });
        const refreshToken = jsonwebtoken_1.default.sign({
            _id: user._id,
            email: user.email,
        }, config_1.REFRESH_TOKEN_SECRET, {
            expiresIn: "7d",
            jwtid,
        });
        await redis_connection_1.redisClient.set((0, redis_services_1.userSessionJwtIdKey)(user._id, jwtid), jwtid, {
            expiration: {
                type: "EX",
                value: 7 * 24 * 60 * 60,
            },
        });
        return {
            data: {
                accessToken,
                refreshToken,
            },
        };
    }
    async signupService(data) {
        const isExist = await this.userRepo.findOne({
            $or: [{ email: data.email }, { userName: data.userName }],
        });
        if (isExist) {
            throw new error_handle_1.BadRequestException("email or username already exists");
        }
        const otp = (0, createOtp_1.random)(6);
        await (0, sendEmail_1.sendEmail)({
            to: data.email,
            subject: "confirm email",
            html: (0, emailTemplate_1.emailTemplate)({ otp, subject: "confirm email" }),
        });
        const user = await user_model_1.userModel.create({
            fullname: data.fullname,
            email: data.email,
            password: data.password,
            gender: data.gender,
            phone: data.phone,
            bio: data.bio,
            age: data.age,
            userName: data.userName,
        });
        const rediskey = (0, redis_services_1.confirmEmailKey)(user._id);
        await redis_connection_1.redisClient.set(rediskey, await (0, hash_1.createHash)(otp), {
            expiration: {
                type: "EX",
                value: 5 * 60,
            },
        });
        await redis_connection_1.redisClient.set((0, redis_services_1.resendOtpKey)(user._id), 0, {
            expiration: {
                type: "EX",
                value: 60,
            },
        });
        await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsKey)(user._id));
        return {
            data: user,
        };
    }
    async loginService({ identifier, password }) {
        const user = await this.userRepo.findOne({
            $or: [{ email: identifier }, { userName: identifier }],
        });
        if (!user) {
            throw new error_handle_1.BadRequestException("invalid credentials");
        }
        if ((user.provider !== undefined && user.provider > user_types_1.ProviderEnum.system) ||
            !user.password) {
            throw new error_handle_1.BadRequestException("use your provider");
        }
        const isMatch = await (0, hash_1.compareHash)(password, user.password);
        if (!isMatch) {
            throw new error_handle_1.BadRequestException("invalid credentials");
        }
        return this.issueAuthTokens(user);
    }
    async refreshToken({ authorization, }) {
        const { user, jti } = await (0, auth_middleware_1.decodeToken)({
            authorization,
            tokenType: auth_middleware_1.TokenEnum.refresh,
        });
        const accessToken = jsonwebtoken_1.default.sign({ _id: user._id, email: user.email }, config_1.ACCESS_TOKEN_SECRET, { expiresIn: "30M", jwtid: jti });
        return { data: { accessToken } };
    }
    async googleLogin(token) {
        if (!token) {
            throw new error_handle_1.BadRequestException("idToken is required");
        }
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: config_1.CLIENT_ID,
        });
        const userData = ticket.getPayload();
        console.log({ userData });
        if (!userData || !userData.email) {
            throw new error_handle_1.BadRequestException("Invalid Google token");
        }
        const { email, name, picture } = userData;
        let user = await user_model_1.userModel.findOne({ email });
        if (user) {
            if (user.provider !== user_types_1.ProviderEnum.google) {
                throw new error_handle_1.BadRequestException("use your provider");
            }
        }
        else {
            const nameParts = (name || email.split("@")[0] || "User").split(" ");
            const firstname = nameParts[0] || "User";
            const lastname = nameParts.slice(1).join(" ") || "User";
            user = await user_model_1.userModel.create({
                email,
                firstname,
                lastname,
                fullname: `${firstname} ${lastname}`,
                profileImage: picture || undefined,
                provider: user_types_1.ProviderEnum.google,
                confirmedAt: new Date(),
                gender: user_types_1.GenderEnum.male,
            });
        }
        return this.issueAuthTokens(user);
    }
    async facebookLogin(accessToken) {
        if (!accessToken) {
            throw new error_handle_1.BadRequestException("accessToken is required");
        }
        if (config_1.FACEBOOK_APP_ID && config_1.FACEBOOK_APP_SECRET) {
            const appToken = `${config_1.FACEBOOK_APP_ID}|${config_1.FACEBOOK_APP_SECRET}`;
            const debugRes = await fetch(`https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${encodeURIComponent(appToken)}`);
            const debugBody = (await debugRes.json().catch(() => null));
            if (!debugRes.ok ||
                !debugBody?.data?.is_valid ||
                debugBody.data.app_id !== config_1.FACEBOOK_APP_ID) {
                throw new error_handle_1.BadRequestException("Invalid Facebook token");
            }
        }
        const profileRes = await fetch(`https://graph.facebook.com/me?fields=id,name,first_name,last_name,email,picture.type(large)&access_token=${encodeURIComponent(accessToken)}`);
        const profile = (await profileRes.json().catch(() => null));
        if (!profileRes.ok || !profile?.id || !profile.email) {
            throw new error_handle_1.BadRequestException("Invalid Facebook token or email permission not granted");
        }
        let user = await user_model_1.userModel.findOne({ email: profile.email });
        if (user) {
            if (user.provider !== user_types_1.ProviderEnum.facebook) {
                throw new error_handle_1.BadRequestException("use your provider");
            }
        }
        else {
            const nameParts = (profile.name ||
                profile.email.split("@")[0] ||
                "User").split(" ");
            const firstname = profile.first_name || nameParts[0] || "User";
            const lastname = profile.last_name || nameParts.slice(1).join(" ") || "User";
            user = await user_model_1.userModel.create({
                email: profile.email,
                firstname,
                lastname,
                profileImage: profile.picture?.data?.url,
                provider: user_types_1.ProviderEnum.facebook,
                confirmedAt: new Date(),
            });
        }
        return this.issueAuthTokens(user);
    }
    async confirmEmail(email, otp) {
        if (!email || !otp) {
            throw new error_handle_1.BadRequestException("email and otp are required");
        }
        const user = await user_model_1.userModel.findOne({
            email,
            confirmedAt: {
                $exists: false,
            },
        });
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found or already confirmed");
        }
        const isBlocked = await redis_connection_1.redisClient.get((0, redis_services_1.attemptsBlockKey)(user._id));
        if (isBlocked) {
            const blockedTTL = await redis_connection_1.redisClient.ttl((0, redis_services_1.attemptsBlockKey)(user._id));
            throw new error_handle_1.BadRequestException(`try again after ${Math.ceil(blockedTTL / 60)} M`);
        }
        const hashedOtp = await redis_connection_1.redisClient.get((0, redis_services_1.confirmEmailKey)(user._id));
        if (!hashedOtp) {
            throw new error_handle_1.BadRequestException("invalid or expired otp");
        }
        const isOtpCorrect = await (0, hash_1.compareHash)(otp, hashedOtp);
        if (!isOtpCorrect) {
            const attempts = await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsKey)(user._id));
            if (attempts >= 5) {
                const blockCount = await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsBlockCountKey)(user._id));
                const blockSecs = calcBlockSecs(blockCount);
                await redis_connection_1.redisClient.set((0, redis_services_1.attemptsKey)(user._id), 0);
                await redis_connection_1.redisClient.set((0, redis_services_1.attemptsBlockKey)(user._id), 0, {
                    expiration: {
                        type: "EX",
                        value: blockSecs,
                    },
                });
                await redis_connection_1.redisClient.del((0, redis_services_1.attemptsKey)(user._id));
                throw new error_handle_1.BadRequestException(`try again after ${Math.ceil(blockSecs / 60)} M`);
            }
            throw new error_handle_1.BadRequestException("invalid otp");
        }
        user.confirmedAt = new Date();
        await user.save();
        const userkeys = await redis_connection_1.redisClient.keys(`${(0, redis_services_1.userPrefixKey)(user._id)}*`);
        if (userkeys.length) {
            await redis_connection_1.redisClient.del(userkeys);
        }
        return {
            data: {},
        };
    }
    async resendConfirmEmailOtp(email) {
        if (!email) {
            throw new error_handle_1.BadRequestException("email is required");
        }
        const user = await user_model_1.userModel.findOne({
            email,
            confirmedAt: {
                $exists: false,
            },
        });
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found or already confirmed");
        }
        const userId = user._id;
        const isBlocked = await redis_connection_1.redisClient.get((0, redis_services_1.attemptsBlockKey)(userId));
        if (isBlocked) {
            const blockedTTL = await redis_connection_1.redisClient.ttl((0, redis_services_1.attemptsBlockKey)(userId));
            throw new error_handle_1.BadRequestException(`try again after ${Math.ceil(blockedTTL / 60)} M`);
        }
        const cannotResend = await redis_connection_1.redisClient.get((0, redis_services_1.resendOtpKey)(userId));
        if (cannotResend) {
            const resendTTL = await redis_connection_1.redisClient.ttl((0, redis_services_1.resendOtpKey)(userId));
            throw new error_handle_1.BadRequestException(`wait ${resendTTL > 0 ? resendTTL : 60} seconds before requesting a new otp`);
        }
        const attempts = await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsKey)(user._id));
        if (attempts >= 5) {
            const blockCount = await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsBlockCountKey)(user._id));
            const blockSecs = calcBlockSecs(blockCount);
            await redis_connection_1.redisClient.set((0, redis_services_1.attemptsBlockKey)(user._id), 0, {
                expiration: {
                    type: "EX",
                    value: blockSecs,
                },
            });
            await redis_connection_1.redisClient.del((0, redis_services_1.attemptsKey)(user._id));
            await redis_connection_1.redisClient.set((0, redis_services_1.attemptsKey)(user._id), 0);
            throw new error_handle_1.BadRequestException(`try again after ${Math.ceil(blockSecs / 60)} M`);
        }
        else {
            await redis_connection_1.redisClient.set((0, redis_services_1.resendOtpKey)(user._id), 0, {
                expiration: {
                    type: "EX",
                    value: 60,
                },
            });
        }
        const otp = (0, createOtp_1.random)(6);
        await (0, sendEmail_1.sendEmail)({
            to: email,
            subject: "confirm email",
            html: (0, emailTemplate_1.emailTemplate)({ otp, subject: "confirm email" }),
        });
        const rediskey = (0, redis_services_1.confirmEmailKey)(user._id);
        await redis_connection_1.redisClient.set(rediskey, await (0, hash_1.createHash)(otp), {
            expiration: {
                type: "EX",
                value: 5 * 60,
            },
        });
        return {
            data: {},
        };
    }
    async forgetPassSendOtp(email) {
        if (!email) {
            throw new error_handle_1.BadRequestException("email is required");
        }
        const user = await user_model_1.userModel.findOne({ email });
        if (!user) {
            return { data: {} };
        }
        if (user.otp?.expireIn &&
            new Date(user.otp.expireIn).getTime() > Date.now()) {
            return { data: {} };
        }
        const otp = (0, createOtp_1.random)(6);
        user.otp = {
            code: await (0, hash_1.createHash)(otp),
            expireIn: new Date(Date.now() + 5 * 60 * 1000),
        };
        await user.save();
        await (0, sendEmail_1.sendEmail)({
            to: email,
            subject: "forget password",
            html: (0, emailTemplate_1.emailTemplate)({
                otp,
                subject: "forget password",
            }),
        });
        return {
            data: {},
        };
    }
    async checkOtp(user, otp) {
        if (!user.otp || new Date(user.otp.expireIn).getTime() < Date.now()) {
            throw new error_handle_1.NotFoundException("otp expired");
        }
        const isMatch = user.otp.code === String(otp) ||
            (await (0, hash_1.compareHash)(String(otp), user.otp.code).catch(() => false));
        if (!isMatch) {
            throw new error_handle_1.BadRequestException("invalid otp");
        }
    }
    async resetPassword(email, otp, password) {
        const user = await user_model_1.userModel.findOne({ email });
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found");
        }
        await this.checkOtp(user, otp);
        user.password = password;
        user.otp = undefined;
        await user.save();
        return {
            data: {},
        };
    }
    async logout(userId, jti) {
        const user = await user_model_1.userModel.findById(userId);
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found");
        }
        const sessionKeys = await redis_connection_1.redisClient.keys(`${(0, redis_services_1.userSessionJwtIdKey)(user._id, jti)}*`);
        if (!sessionKeys || sessionKeys.length === 0) {
            throw new error_handle_1.BadRequestException("already logged out");
        }
        const deletecount = await redis_connection_1.redisClient.del(sessionKeys);
        if (deletecount < 1) {
            throw new error_handle_1.BadRequestException("already logged out");
        }
        return {
            data: {},
        };
    }
    async logoutFromAllDevices(userId) {
        const user = await user_model_1.userModel.findById(userId);
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found");
        }
        const sessionKeys = await redis_connection_1.redisClient.keys(`${(0, redis_services_1.userSessionJwtIdPrefixKey)(user._id)}*`);
        if (!sessionKeys || sessionKeys.length === 0) {
            throw new error_handle_1.BadRequestException("already logged out");
        }
        const deletecount = await redis_connection_1.redisClient.del(sessionKeys);
        if (deletecount < 1) {
            throw new error_handle_1.BadRequestException("already logged out");
        }
        return {
            data: {},
        };
    }
    async uploadProfileImage(user, file) {
        if (!file) {
            throw new error_handle_1.BadRequestException("image is required");
        }
        const previousImage = user.profileImage;
        const key = await s3_services_1.default.UploadFile({
            path: `users/${user._id}/profile`,
            file,
        });
        user.profileImage = key;
        await user.save();
        if (previousImage &&
            !previousImage.startsWith("http") &&
            !previousImage.startsWith("uploads") &&
            !previousImage.startsWith("./")) {
            await s3_services_1.default.DeleteFile({ Key: previousImage }).catch(() => { });
        }
        return {
            data: {
                profileImage: key,
                url: s3_services_1.default.getFileUrl(key),
            },
        };
    }
    async uploadUserFiles(user, files) {
        const imageFile = files?.image?.[0];
        const extraFiles = files?.images ?? [];
        if (!imageFile && !extraFiles.length) {
            throw new error_handle_1.BadRequestException("at least one file is required");
        }
        let profileImage;
        let profileImageUrl;
        if (imageFile) {
            const uploadedProfile = await this.uploadProfileImage(user, imageFile);
            profileImage = uploadedProfile.data.profileImage;
            profileImageUrl = uploadedProfile.data.url;
        }
        const uploadedKeys = extraFiles.length
            ? await s3_services_1.default.UploadFiles({
                path: `users/${user._id}/files`,
                files: extraFiles,
            })
            : [];
        return {
            data: {
                ...(profileImage ? { profileImage, profileImageUrl } : {}),
                files: uploadedKeys.map((key) => ({
                    key,
                    url: s3_services_1.default.getFileUrl(key),
                })),
            },
        };
    }
    async presignerCreate(filename, contentType, userId) {
        const { key, url } = await s3_services_1.default.createPresignedURL({
            filename,
            ContentType: contentType,
            path: `presigned/${userId}/profileImage`,
        });
        return {
            data: {
                key,
                url,
            },
        };
    }
    async sendFriendReq(from, to) {
        const user = await this.userRepo.findOne({
            _id: to,
        });
        if (!user) {
            throw new error_handle_1.NotFoundException("user not found");
        }
        const friendRequest = await friendRequest_model_1.friendRequestModel.create({
            from,
            to,
        });
        return {
            data: {
                friendRequest,
            },
        };
    }
    async listFriendRequests(userId) {
        const friendRequests = await friendRequest_model_1.friendRequestModel.find({
            $or: [{ to: userId }, { from: userId }],
            status: user_types_1.FriendRequestEnum.pending,
        }, {
            populate: [
                {
                    path: "from",
                    match: {
                        _id: {
                            $ne: userId,
                        },
                    },
                },
                {
                    path: "to",
                    match: {
                        _id: {
                            $ne: userId,
                        },
                    },
                },
            ],
        });
        return {
            data: {
                friendRequests,
            },
        };
    }
    async listFriends(userId) {
        const friendRequests = await friendRequest_model_1.friendRequestModel
            .find({
            $or: [{ to: userId }, { from: userId }],
            status: user_types_1.FriendRequestEnum.accepted,
        })
            .populate("from to", "firstname lastname profileImage");
        const friends = friendRequests.map((ele) => {
            return ele.to || ele.from;
        });
        return {
            data: {
                friendRequests,
            },
        };
    }
    async friendRequestResponse(userId, friendReq, status) {
        console.log({
            _id: friendReq,
            to: userId,
        });
        const friendRequest = await friendRequest_model_1.friendRequestModel.findOne({
            _id: friendReq,
            to: userId,
        });
        console.log({ friendRequest });
        if (!friendRequest) {
            throw new error_handle_1.NotFoundException();
        }
        if (friendRequest.status != user_types_1.FriendRequestEnum.pending) {
            throw new error_handle_1.BadRequestException("friend request not pending");
        }
        friendRequest.status = status;
        await friendRequest.save();
        return {
            data: {
                friendRequest,
            },
        };
    }
}
exports.userServices = new UserService();
const signupService = (data) => exports.userServices.signupService(data);
exports.signupService = signupService;
const loginService = (data) => exports.userServices.loginService(data);
exports.loginService = loginService;
const refreshToken = (param) => exports.userServices.refreshToken(param);
exports.refreshToken = refreshToken;
const googleLogin = (token) => exports.userServices.googleLogin(token);
exports.googleLogin = googleLogin;
const facebookLogin = (accessToken) => exports.userServices.facebookLogin(accessToken);
exports.facebookLogin = facebookLogin;
const confirmEmail = (email, otp) => exports.userServices.confirmEmail(email, otp);
exports.confirmEmail = confirmEmail;
const resendConfirmEmailOtp = (email) => exports.userServices.resendConfirmEmailOtp(email);
exports.resendConfirmEmailOtp = resendConfirmEmailOtp;
const forgetPassSendOtp = (email) => exports.userServices.forgetPassSendOtp(email);
exports.forgetPassSendOtp = forgetPassSendOtp;
const resetPassword = (email, otp, pass) => exports.userServices.resetPassword(email, otp, pass);
exports.resetPassword = resetPassword;
const checkOtp = (user, otp) => exports.userServices.checkOtp(user, otp);
exports.checkOtp = checkOtp;
const logout = (userId, jti) => exports.userServices.logout(userId, jti);
exports.logout = logout;
const logoutFromAllDevices = (userId) => exports.userServices.logoutFromAllDevices(userId);
exports.logoutFromAllDevices = logoutFromAllDevices;
const uploadProfileImage = (user, file) => exports.userServices.uploadProfileImage(user, file);
exports.uploadProfileImage = uploadProfileImage;
const uploadUserFiles = (user, files) => exports.userServices.uploadUserFiles(user, files);
exports.uploadUserFiles = uploadUserFiles;
const presignerCreate = (filename, contentType, userId) => exports.userServices.presignerCreate(filename, contentType, userId);
exports.presignerCreate = presignerCreate;
const sendFriendReq = (from, to) => exports.userServices.sendFriendReq(from, to);
exports.sendFriendReq = sendFriendReq;
const listFriendRequests = (userId) => exports.userServices.listFriendRequests(userId);
exports.listFriendRequests = listFriendRequests;
const friendRequestResponse = (userId, friendReq, status) => exports.userServices.friendRequestResponse(userId, friendReq, status);
exports.friendRequestResponse = friendRequestResponse;
//# sourceMappingURL=user.service.js.map