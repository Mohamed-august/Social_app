import z from 'zod';
import { PostAvailabilityEnum, ReactionEnum } from './post.types';
export declare const MAX_POST_ATTACHMENTS = 5;
export declare const postFields: {
    content: z.ZodString;
    availability: z.ZodPipe<z.ZodCoercedNumber<unknown>, z.ZodEnum<typeof PostAvailabilityEnum>>;
    allowComments: z.ZodUnion<readonly [z.ZodBoolean, z.ZodCodec<z.ZodString, z.ZodBoolean>]>;
    tags: z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>;
    removeAttachments: z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>;
    reaction: z.ZodEnum<typeof ReactionEnum>;
    id: z.ZodString;
};
export declare const createPostSchema: {
    body: z.ZodObject<{
        content: z.ZodOptional<z.ZodString>;
        availability: z.ZodOptional<z.ZodPipe<z.ZodCoercedNumber<unknown>, z.ZodEnum<typeof PostAvailabilityEnum>>>;
        allowComments: z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodCodec<z.ZodString, z.ZodBoolean>]>>;
        tags: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
    }, z.core.$strict>;
};
export type createPostData = z.infer<typeof createPostSchema.body>;
export declare const updatePostSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        content: z.ZodOptional<z.ZodString>;
        availability: z.ZodOptional<z.ZodPipe<z.ZodCoercedNumber<unknown>, z.ZodEnum<typeof PostAvailabilityEnum>>>;
        allowComments: z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodCodec<z.ZodString, z.ZodBoolean>]>>;
        tags: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
        removeAttachments: z.ZodOptional<z.ZodPreprocess<z.ZodArray<z.ZodString>, unknown>>;
    }, z.core.$strict>;
};
export type updatePostData = z.infer<typeof updatePostSchema.body>;
export declare const postIdSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
    }, z.core.$strict>;
};
export declare const listPostsSchema: {
    query: z.ZodObject<{
        page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
        userId: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>;
};
export type listPostsData = z.infer<typeof listPostsSchema.query>;
export declare const reactPostSchema: {
    params: z.ZodObject<{
        postId: z.ZodString;
    }, z.core.$strict>;
    body: z.ZodObject<{
        reaction: z.ZodEnum<typeof ReactionEnum>;
    }, z.core.$strict>;
};
export type reactPostData = z.infer<typeof reactPostSchema.body>;
//# sourceMappingURL=post.validation.d.ts.map