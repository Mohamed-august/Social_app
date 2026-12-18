"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rootMutationFields = exports.rootQueryFields = void 0;
const user_fields_1 = require("../modules/user/graphql/user.fields");
const post_fields_1 = require("../modules/post/graphql/post.fields");
const comment_fields_1 = require("../modules/comment/graphql/comment.fields");
exports.rootQueryFields = {
    ...user_fields_1.userFields.queries,
    ...post_fields_1.postFields.queries,
    ...comment_fields_1.commentFields.queries,
};
exports.rootMutationFields = {
    ...user_fields_1.userFields.mutations,
    ...post_fields_1.postFields.mutations,
    ...comment_fields_1.commentFields.mutations,
};
//# sourceMappingURL=schema.js.map