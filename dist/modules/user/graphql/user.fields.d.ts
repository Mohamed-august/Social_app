export declare const userFields: {
    queries: {
        me: {
            resolve: (_parent: unknown, _args: unknown, context: import("../../../graphql/context").GraphQLContext) => Promise<import("mongoose").Document<unknown, {}, import("../user.types").IUser, {}, import("mongoose").DefaultSchemaOptions> & import("../user.types").IUser & {
                _id: import("mongoose").Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            }>;
        };
    };
    mutations: {};
};
//# sourceMappingURL=user.fields.d.ts.map