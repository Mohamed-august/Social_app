import type { GraphQLContext } from "../../../graphql/context";

export const postResolver = {
    posts: async (_parent: unknown, _args: unknown, _context: GraphQLContext) => {
        return [];
    },
};
