import { postResolver } from "./post.resolver";

export const postFields = {
    queries: {
        posts: {
            resolve: postResolver.posts,
        },
    },
    mutations: {},
};
