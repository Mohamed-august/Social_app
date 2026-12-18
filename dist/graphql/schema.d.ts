export declare const rootQueryFields: {
    me: {
        resolve: (_parent: unknown, _args: unknown, context: import("./context").GraphQLContext) => Promise<import("mongoose").Document<unknown, {}, import("../modules/user/user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../modules/user/user.types").IUser & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }>;
    };
    posts: {
        resolve: (_parent: unknown, _args: unknown, _context: import("./context").GraphQLContext) => Promise<never[]>;
    };
    comments: {
        resolve: (_parent: unknown, _args: unknown, _context: import("./context").GraphQLContext) => Promise<never[]>;
    };
};
export declare const rootMutationFields: {};
//# sourceMappingURL=schema.d.ts.map