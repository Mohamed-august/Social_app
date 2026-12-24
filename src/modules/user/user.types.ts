import { HydratedDocument, Types } from "mongoose";

export enum GenderEnum {
  male,
  female,
}

export enum ProviderEnum {
  system,
  google,
  facebook,
}

export enum RoleEnum {
  user,
  admin,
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

export enum FriendRequestEnum {
  pending,
  accepted,
  rejected,
}

export interface IFriendRequest {
  to: Types.ObjectId;
  from: Types.ObjectId;
  status: FriendRequestEnum;
}

export type HFriendRequest = HydratedDocument<IFriendRequest>;
