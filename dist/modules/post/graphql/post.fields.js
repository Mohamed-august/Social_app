"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postFields = void 0;
const post_resolver_1 = require("./post.resolver");
exports.postFields = {
    queries: {
        posts: {
            resolve: post_resolver_1.postResolver.posts,
        },
    },
    mutations: {},
};
//# sourceMappingURL=post.fields.js.map