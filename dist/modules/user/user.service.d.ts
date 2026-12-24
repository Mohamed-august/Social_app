import type { loginData, signupData } from "./user.validation";
import { FriendRequestEnum, type HUser } from "./user.types";
import type { Types } from "mongoose";
declare class UserService {
    private userRepo;
    private issueAuthTokens;
    signupService(data: signupData): Promise<{
        data: import("mongoose").Document<unknown, {}, import("./user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IUser & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    loginService({ identifier, password }: loginData): Promise<{
        data: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    refreshToken({ authorization, }: {
        authorization?: string | undefined;
    }): Promise<{
        data: {
            accessToken: string;
        };
    }>;
    googleLogin(token: string): Promise<{
        data: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    facebookLogin(accessToken: string): Promise<{
        data: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    confirmEmail(email: string, otp: string): Promise<{
        data: {};
    }>;
    resendConfirmEmailOtp(email: string): Promise<{
        data: {};
    }>;
    forgetPassSendOtp(email: string): Promise<{
        data: {};
    }>;
    checkOtp(user: HUser, otp: string): Promise<void>;
    resetPassword(email: string, otp: string, password: string): Promise<{
        data: {};
    }>;
    logout(userId: string | Types.ObjectId, jti: string): Promise<{
        data: {};
    }>;
    logoutFromAllDevices(userId: string | Types.ObjectId): Promise<{
        data: {};
    }>;
    uploadProfileImage(user: HUser, file: Express.Multer.File): Promise<{
        data: {
            profileImage: string;
            url: string;
        };
    }>;
    uploadUserFiles(user: HUser, files: {
        image?: Express.Multer.File[];
        images?: Express.Multer.File[];
    } | undefined): Promise<{
        data: {
            profileImage?: string;
            profileImageUrl?: string | undefined;
            files: {
                key: string;
                url: string;
            }[];
        };
    }>;
    presignerCreate(filename: string, contentType: string, userId: string | Types.ObjectId): Promise<{
        data: {
            key: string | undefined;
            url: string;
        };
    }>;
    sendFriendReq(from: Types.ObjectId, to: Types.ObjectId): Promise<{
        data: {
            friendRequest: import("mongoose").Document<unknown, {}, import("./user.types").IFriendRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IFriendRequest & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    listFriendRequests(userId: Types.ObjectId): Promise<{
        data: {
            friendRequests: (import("mongoose").Document<unknown, {}, Pick<import("./user.types").IFriendRequest, never>, {}, import("mongoose").DefaultSchemaOptions> & Pick<import("./user.types").IFriendRequest, never> & Required<{
                _id: unknown;
            }> & {
                __v: number;
            } & {
                id: string;
            })[];
        };
    }>;
    listFriends(userId: Types.ObjectId): Promise<{
        data: {
            friendRequests: (import("mongoose").Document<unknown, {}, import("./user.types").IFriendRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IFriendRequest & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            })[];
        };
    }>;
    friendRequestResponse(userId: Types.ObjectId, friendReq: Types.ObjectId, status: FriendRequestEnum.accepted | FriendRequestEnum.rejected): Promise<{
        data: {
            friendRequest: import("mongoose").Document<unknown, {}, import("./user.types").IFriendRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IFriendRequest & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
}
export declare const userServices: UserService;
export declare const signupService: (data: signupData) => Promise<{
    data: import("mongoose").Document<unknown, {}, import("./user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IUser & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    };
}>;
export declare const loginService: (data: loginData) => Promise<{
    data: {
        accessToken: string;
        refreshToken: string;
    };
}>;
export declare const refreshToken: (param: {
    authorization?: string | undefined;
}) => Promise<{
    data: {
        accessToken: string;
    };
}>;
export declare const googleLogin: (token: string) => Promise<{
    data: {
        accessToken: string;
        refreshToken: string;
    };
}>;
export declare const facebookLogin: (accessToken: string) => Promise<{
    data: {
        accessToken: string;
        refreshToken: string;
    };
}>;
export declare const confirmEmail: (email: string, otp: string) => Promise<{
    data: {};
}>;
export declare const resendConfirmEmailOtp: (email: string) => Promise<{
    data: {};
}>;
export declare const forgetPassSendOtp: (email: string) => Promise<{
    data: {};
}>;
export declare const resetPassword: (email: string, otp: string, pass: string) => Promise<{
    data: {};
}>;
export declare const checkOtp: (user: HUser, otp: string) => Promise<void>;
export declare const logout: (userId: string | Types.ObjectId, jti: string) => Promise<{
    data: {};
}>;
export declare const logoutFromAllDevices: (userId: string | Types.ObjectId) => Promise<{
    data: {};
}>;
export declare const uploadProfileImage: (user: HUser, file: Express.Multer.File) => Promise<{
    data: {
        profileImage: string;
        url: string;
    };
}>;
export declare const uploadUserFiles: (user: HUser, files: {
    image?: Express.Multer.File[];
    images?: Express.Multer.File[];
} | undefined) => Promise<{
    data: {
        profileImage?: string;
        profileImageUrl?: string | undefined;
        files: {
            key: string;
            url: string;
        }[];
    };
}>;
export declare const presignerCreate: (filename: string, contentType: string, userId: string | Types.ObjectId) => Promise<{
    data: {
        key: string | undefined;
        url: string;
    };
}>;
export declare const sendFriendReq: (from: Types.ObjectId, to: Types.ObjectId) => Promise<{
    data: {
        friendRequest: import("mongoose").Document<unknown, {}, import("./user.types").IFriendRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IFriendRequest & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        };
    };
}>;
export declare const listFriendRequests: (userId: Types.ObjectId) => Promise<{
    data: {
        friendRequests: (import("mongoose").Document<unknown, {}, Pick<import("./user.types").IFriendRequest, never>, {}, import("mongoose").DefaultSchemaOptions> & Pick<import("./user.types").IFriendRequest, never> & Required<{
            _id: unknown;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    };
}>;
export declare const friendRequestResponse: (userId: Types.ObjectId, friendReq: Types.ObjectId, status: FriendRequestEnum.accepted | FriendRequestEnum.rejected) => Promise<{
    data: {
        friendRequest: import("mongoose").Document<unknown, {}, import("./user.types").IFriendRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./user.types").IFriendRequest & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        };
    };
}>;
export {};
//# sourceMappingURL=user.service.d.ts.map