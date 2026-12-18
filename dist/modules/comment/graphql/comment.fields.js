"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentFields = void 0;
const comment_resolver_1 = require("./comment.resolver");
exports.commentFields = {
    queries: {
        comments: {
            resolve: comment_resolver_1.commentResolver.comments,
        },
    },
    mutations: {},
};
//# sourceMappingURL=comment.fields.js.map