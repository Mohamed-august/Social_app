import type { GraphQLContext } from "../../../graphql/context";
export declare const userResolver: {
    me: (_parent: unknown, _args: unknown, context: GraphQLContext) => Promise<import("mongoose").Document<unknown, {}, import("../user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../user.types").IUser & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
};
//# sourceMappingURL=user.resolver.d.ts.map