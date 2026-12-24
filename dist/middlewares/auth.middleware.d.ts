import { Types } from "mongoose";
import { NextFunction, Request, Response } from "express";
import { HUser, RoleEnum } from "../modules/user/user.types";
export declare enum TokenEnum {
    access = 0,
    refresh = 1
}
declare module "express-serve-static-core" {
    interface Request {
        user?: HUser;
        jti?: string;
    }
}
declare module "socket.io" {
    interface Socket {
        user?: HUser;
        jti?: string;
    }
}
export declare const decodeToken: ({ authorization, tokenType, }: {
    authorization?: string | undefined;
    tokenType?: TokenEnum;
}) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../modules/user/user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../modules/user/user.types").IUser & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    };
    jti: string;
}>;
export declare const auth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const authorization: (...roles: RoleEnum[]) => (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.middleware.d.ts.map