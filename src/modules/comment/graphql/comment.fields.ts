import { commentResolver } from "./comment.resolver";

export const commentFields = {
    queries: {
        comments: {
            resolve: commentResolver.comments,
        },
    },
    mutations: {},
};
