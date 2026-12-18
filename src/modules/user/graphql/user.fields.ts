import { userResolver } from "./user.resolver";

export const userFields = {
    queries: {
        me: {
            resolve: userResolver.me,
        },
    },
    mutations: {},
};
