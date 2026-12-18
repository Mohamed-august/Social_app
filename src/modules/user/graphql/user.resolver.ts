import type { GraphQLContext } from "../../../graphql/context";
import { graphqlAuth } from "../../../graphql/middlewares/auth.graphql";

export const userResolver = {
    me: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
        const { user } = await graphqlAuth(context);
        return user;
    },
};
