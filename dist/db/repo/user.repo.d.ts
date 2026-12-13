import type { IUser } from "../../modules/user/user.types";
import { BaseRepo } from "./base.repo";
export declare class UserRepo extends BaseRepo<IUser> {
    constructor();
    findByEmail(email: string): Promise<(import("mongoose").Document<unknown, {}, IUser, {}, import("mongoose").DefaultSchemaOptions> & IUser & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
//# sourceMappingURL=user.repo.d.ts.map