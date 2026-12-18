import type { GraphQLContext } from "../../../graphql/context";

export const commentResolver = {
    comments: async (_parent: unknown, _args: unknown, _context: GraphQLContext) => {
        return [];
    },
};
