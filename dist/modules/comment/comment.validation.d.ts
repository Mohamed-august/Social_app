import z from 'zod';
import { ReactionEnum } from '../post/post.types';
export declare const commentFields: {
    content: z.ZodString;
    tags: z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>;
    removeAttachment: z.ZodUnion<readonly [z.ZodBoolean, z.ZodCodec<z.ZodString, z.ZodBoolean>]>;
    reaction: z.ZodEnum<typeof ReactionEnum>;
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    id: z.ZodString;
};
declare const paginationQuery: z.ZodObject<{
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strict>;
export type paginationData = z.infer<typeof paginationQuery>;
export declare const createCommentSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        content: z.ZodOptional<z.ZodString>;
        tags: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
    }, z.core.$strict>;
};
export type createCommentData = z.infer<typeof createCommentSchema.body>;
export declare const replyCommentSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
        commentId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        content: z.ZodOptional<z.ZodString>;
        tags: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
    }, z.core.$strict>;
};
export declare const listCommentsSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
    }, z.core.$strict>;
    query: z.ZodObject<{
        page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    }, z.core.$strict>;
};
export declare const listRepliesSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
        commentId: z.ZodString;
    }, z.core.$strict>;
    query: z.ZodObject<{
        page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    }, z.core.$strict>;
};
export declare const commentIdSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
        commentId: z.ZodString;
    }, z.core.$strict>;
};
export declare const updateCommentSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
        commentId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        content: z.ZodOptional<z.ZodString>;
        tags: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
        removeAttachment: z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodCodec<z.ZodString, z.ZodBoolean>]>>;
    }, z.core.$strict>;
};
export type updateCommentData = z.infer<typeof updateCommentSchema.body>;
export declare const reactCommentSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
        commentId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        reaction: z.ZodEnum<typeof ReactionEnum>;
    }, z.core.$strict>;
};
export type reactCommentData = z.infer<typeof reactCommentSchema.body>;
export {};
//# sourceMappingURL=comment.validation.d.ts.map