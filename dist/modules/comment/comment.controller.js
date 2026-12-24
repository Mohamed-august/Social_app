"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const validation_middleware_1 = require("../../middlewares/validation.middleware");
const uploadFile_1 = require("../../utils/multer/uploadFile");
const success_res_1 = require("../../utils/success.res");
const comment_services_1 = require("./comment.services");
const comment_validation_1 = require("./comment.validation");
// mounted under /posts/:postId, mergeParams gives access to postId
const router = (0, express_1.Router)({ mergeParams: true });
exports.routes = {
    base: "/:postId/comments", // relative to /posts
    comments: "/", // POST | GET
    comment: "/:commentId", // GET | PATCH | DELETE
    replies: "/:commentId/replies", // POST | GET
    react: "/:commentId/react", // PATCH
};
const uploadAttachment = (0, uploadFile_1.uploadFile)({
    storageType: uploadFile_1.StorageTypeEnum.MEMORY,
}).single("attachment");
router
    .route(exports.routes.comments)
    .post(auth_middleware_1.auth, uploadAttachment, (0, validation_middleware_1.validation)(comment_validation_1.createCommentSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.createComment(req.user, req.params.postId, req.body, req.file);
    (0, success_res_1.successRes)({ res, data, status: 201 });
})
    .get(auth_middleware_1.auth, (0, validation_middleware_1.validation)(comment_validation_1.listCommentsSchema), async (req, res) => {
    // req.query is read-only in express 5, so parse again to get defaults and coerced values
    const query = comment_validation_1.listCommentsSchema.query.parse(req.query);
    const { data } = await comment_services_1.commentServices.listComments(req.user, req.params.postId, query);
    return {
        data,
    };
});
router
    .route(exports.routes.comment)
    .get(auth_middleware_1.auth, (0, validation_middleware_1.validation)(comment_validation_1.commentIdSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.getComment(req.user, req.params.postId, req.params.commentId);
})
    .patch(auth_middleware_1.auth, uploadAttachment, (0, validation_middleware_1.validation)(comment_validation_1.updateCommentSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.updateComment(req.user, req.params.postId, req.params.commentId, req.body, req.file);
    (0, success_res_1.successRes)({ res, data, status: 200 });
})
    .delete(auth_middleware_1.auth, (0, validation_middleware_1.validation)(comment_validation_1.commentIdSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.deleteComment(req.user, req.params.postId, req.params.commentId);
    return {
        data,
        message: "comment deleted",
    };
});
router
    .route(exports.routes.replies)
    .post(auth_middleware_1.auth, uploadAttachment, (0, validation_middleware_1.validation)(comment_validation_1.replyCommentSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.replyComment(req.user, req.params.postId, req.params.commentId, req.body, req.file);
    return {
        data,
        status: 201,
        message: "reply created",
    };
})
    .get(auth_middleware_1.auth, (0, validation_middleware_1.validation)(comment_validation_1.listRepliesSchema), async (req, res) => {
    const query = comment_validation_1.listRepliesSchema.query.parse(req.query);
    const { data } = await comment_services_1.commentServices.listReplies(req.user, req.params.postId, req.params.commentId, query);
    (0, success_res_1.successRes)({ res, data });
});
router.patch(exports.routes.react, auth_middleware_1.auth, (0, validation_middleware_1.validation)(comment_validation_1.reactCommentSchema), async (req, res) => {
    const { data } = await comment_services_1.commentServices.react(req.user, req.params.postId, req.params.commentId, req.body);
    (0, success_res_1.successRes)({ res, data });
});
exports.default = router;
//# sourceMappingURL=comment.controller.js.map