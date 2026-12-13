import { Router } from "express";
import { auth } from "../../middlewares/auth.middleware";
import { validation } from "../../middlewares/validation.middleware";
import { StorageTypeEnum, uploadFile } from "../../utils/multer/uploadFile";
import { successRes } from "../../utils/success.res";
import type { HUser } from "../user/user.types";
import { commentServices } from "./comment.services";
import {
    commentIdSchema,
    createCommentSchema,
    listCommentsSchema,
    listRepliesSchema,
    reactCommentSchema,
    replyCommentSchema,
    updateCommentSchema
} from "./comment.validation";

// mounted under /posts/:postId, mergeParams gives access to postId
const router = Router({ mergeParams: true })



export const routes = {
    base: "/:postId/comments",              // relative to /posts
    comments: "/",                          // POST | GET
    comment: "/:commentId",                 // GET | PATCH | DELETE
    replies: "/:commentId/replies",         // POST | GET
    react: "/:commentId/react",             // PATCH
}


const uploadAttachment = uploadFile({ storageType: StorageTypeEnum.MEMORY }).single("attachment")



router.route(routes.comments)
    .post(
        auth,
        uploadAttachment,
        validation(createCommentSchema),
        async (req, res) => {
            const { data } = await commentServices.createComment(
                req.user as HUser,
                req.params.postId as string,
                req.body,
                req.file
            )
            successRes({ res, data, status: 201 })
        }
    )
    .get(
        auth,
        validation(listCommentsSchema),
        async (req, res) => {
            // req.query is read-only in express 5, so parse again to get defaults and coerced values
            const query = listCommentsSchema.query.parse(req.query)
            const { data } = await commentServices.listComments(req.user as HUser, req.params.postId as string, query)
            return {
                data
            }
        })


router.route(routes.comment)
    .get(
        auth,
        validation(commentIdSchema),
        async (req, res) => {
            const { data } = await commentServices.getComment(
                req.user as HUser,
                req.params.postId as string,
                req.params.commentId as string
            )

        }
    )
    .patch(
        auth,
        uploadAttachment,
        validation(updateCommentSchema),
        async (req, res) => {
            const { data } = await commentServices.updateComment(
                req.user as HUser,
                req.params.postId as string,
                req.params.commentId as string,
                req.body,
                req.file
            )
            successRes({ res, data, status: 200 })
        }
    )
    .delete(
        auth,
        validation(commentIdSchema),
        async (req, res) => {
            const { data } = await commentServices.deleteComment(
                req.user as HUser,
                req.params.postId as string,
                req.params.commentId as string
            )
            return {
                data,
                msg: "comment deleted"
            }
        })


router.route(routes.replies)
    .post(
        auth,
        uploadAttachment,
        validation(replyCommentSchema),
        async (req, res) => {
            const { data } = await commentServices.replyComment(
                req.user as HUser,
                req.params.postId as string,
                req.params.commentId as string,
                req.body,
                req.file
            )
            return {
                data,
                status: 201,
                msg: "reply created"
            }
        })
    
    .get(
        auth,
        validation(listRepliesSchema),
        async (req, res) => {
            const query = listRepliesSchema.query.parse(req.query)
            const { data } = await commentServices.listReplies(
                req.user as HUser,
                req.params.postId as string,
                req.params.commentId as string,
                query
            )
            successRes({ res, data })
        })
    


router.patch(routes.react, auth, validation(reactCommentSchema), async (req, res) => {
    const { data } = await commentServices.react(
        req.user as HUser,
        req.params.postId as string,
        req.params.commentId as string,
        req.body
    )
    successRes({ res, data })
})

export default router
