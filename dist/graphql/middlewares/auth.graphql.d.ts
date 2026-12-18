import type { RoleEnum } from "../../modules/user/user.types";
import type { GraphQLContext } from "../context";
export declare const graphqlAuth: (context: GraphQLContext) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../../modules/user/user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../../modules/user/user.types").IUser & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    };
    jti: string;
}>;
export declare const graphqlAuthorization: (context: GraphQLContext, ...roles: RoleEnum[]) => Promise<{
    user: import("mongoose").Document<unknown, {}, import("../../modules/user/user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../../modules/user/user.types").IUser & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    };
    jti: string;
}>;
//# sourceMappingURL=auth.graphql.d.ts.map