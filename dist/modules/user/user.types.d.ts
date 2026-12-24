import { HydratedDocument, Types } from "mongoose";
export declare enum GenderEnum {
    male = 0,
    female = 1
}
export declare enum ProviderEnum {
    system = 0,
    google = 1,
    facebook = 2
}
export declare enum RoleEnum {
    user = 0,
    admin = 1
}
export interface IOtp {
    code: string;
    expireIn: Date;
}
export interface IUser {
    firstname: string;
    lastname: string;
    email: string;
    password?: string | undefined;
    confirmPassword?: string | undefined;
    phone?: string | undefined;
    age?: number | undefined;
    profileImage?: string | undefined;
    gender?: GenderEnum | undefined;
    provider: ProviderEnum;
    role?: RoleEnum | undefined;
    bio?: string | undefined;
    userName?: string | undefined;
    confirmedAt?: Date | undefined;
    blockedAt?: Date | undefined;
    fullname: string;
    deletedAt?: Date | undefined;
    otp?: IOtp | undefined;
    friends?: Types.ObjectId[];
}
export type HUser = HydratedDocument<IUser>;
export declare enum FriendRequestEnum {
    pending = 0,
    accepted = 1,
    rejected = 2
}
export interface IFriendRequest {
    to: Types.ObjectId;
    from: Types.ObjectId;
    status: FriendRequestEnum;
}
export type HFriendRequest = HydratedDocument<IFriendRequest>;
//# sourceMappingURL=user.types.d.ts.map