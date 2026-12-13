import { Router } from "express";
import { auth } from "../../middlewares/auth.middleware";
import { validation } from "../../middlewares/validation.middleware";
import { StorageTypeEnum, uploadFile } from "../../utils/multer/uploadFile";
import { successRes } from "../../utils/success.res";
import type { HUser } from "../user/user.types";
import commentRouter, { routes as commentRoutes } from "../comment/comment.controller";
import { postServices } from "./post.services";
import {
    createPostSchema,
    listPostsSchema,
    MAX_POST_ATTACHMENTS,
    postIdSchema,
    reactPostSchema,
    updatePostSchema
} from "./post.validation";
const router = Router()



export const routes = {
    base: "/posts",
    posts: "/",                 // POST | GET
    post: "/:postId",           // GET | PATCH | DELETE
    react: "/:postId/react",    // PATCH
}


const uploadAttachments = uploadFile({ storageType: StorageTypeEnum.MEMORY }).array("attachments", MAX_POST_ATTACHMENTS)



router.route(routes.posts)
    .post(
        auth,
        uploadAttachments,
        validation(createPostSchema),
        async (req, res) => {
            const { data } = await postServices.createPost(req.user as HUser, req.body, req.files as Express.Multer.File[])
            successRes({ res, data, status: 201 })
        })
    .get(
        auth,
        validation(listPostsSchema),
        async (req, res) => {
            // req.query is read-only in express 5, so parse again to get defaults and coerced values
            const query = listPostsSchema.query.parse(req.query)
            const { data } = await postServices.listPosts(req.user as HUser, query)
            successRes({ res, data, status: 201 })
        })



router.route(routes.post)
    .get(
        auth,
        validation(postIdSchema),
        async (req, res) => {
            const { data } = await postServices.getPost(req.user as HUser, req.params.postId as string)
            successRes({ res, data })
        })
    .patch(
        auth,
        uploadAttachments,
        validation(updatePostSchema),
        async (req, res) => {
            const { data } = await postServices.updatePost(
                req.user as HUser,
                req.params.postId as string,
                req.body,
                req.files as Express.Multer.File[]
            )
            successRes({ res, data, status: 200 })
        })

    .delete(
        auth,
        validation(postIdSchema),
        async (req, res) => {
            const { data } = await postServices.deletePost(req.user as HUser, req.params.postId as string)
            successRes({ res, data, status: 200 })
        })


router.patch(routes.react, auth, validation(reactPostSchema), async (req, res) => {
    const { data } = await postServices.react(req.user as HUser, req.params.postId as string, req.body)
    // const { data } = await postServices.reactWithPipeline(req.user as HUser, req.params.postId as string, req.body)
    successRes({ res, data })
})


// /posts/:postId/comments
router.use(commentRoutes.base, commentRouter)

export default router
