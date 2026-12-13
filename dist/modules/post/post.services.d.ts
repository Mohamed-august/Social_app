import { Types } from "mongoose";
import { type HUser } from "../user/user.types";
import { ReactionEnum, type IPost } from "./post.types";
import { type createPostData, type listPostsData, type reactPostData, type updatePostData } from "./post.validation";
declare class PostService {
    private postRepo;
    private userRepo;
    private commentRepo;
    private friendRequestRepo;
    private readonly populate;
    private getFriendIds;
    private visibilityFilter;
    validateTags(user: HUser, tags: string[]): Promise<Types.ObjectId[]>;
    private uploadAttachments;
    findVisiblePost(user: HUser, postId: string): Promise<import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    private findOwnPost;
    createPost(user: HUser, data: createPostData, files?: Express.Multer.File[]): Promise<{
        data: {
            post: import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    listPosts(user: HUser, { page, limit, userId }: listPostsData): Promise<{
        data: {
            posts: (import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            })[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                pages: number;
            };
        };
    }>;
    getPost(user: HUser, postId: string): Promise<{
        data: {
            post: import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    updatePost(user: HUser, postId: string, data: updatePostData, files?: Express.Multer.File[]): Promise<{
        data: {
            post: import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    deletePost(user: HUser, postId: string): Promise<{
        data: {};
    }>;
    react(user: HUser, postId: string, { reaction }: reactPostData): Promise<{
        data: {
            reaction: ReactionEnum | null;
            reactionsCount: number;
            summary: Partial<Record<"angry" | "haha" | "like" | "love" | "sad" | "wow", number>>;
        };
    }>;
    reactWithPipeline(user: HUser, postId: string, { reaction }: reactPostData): Promise<{
        data: {
            reaction: ReactionEnum | null;
            reactionsCount: number;
            summary: Partial<Record<"angry" | "haha" | "like" | "love" | "sad" | "wow", number>>;
        };
    }>;
    private reactionsSummary;
}
export declare const postServices: PostService;
export {};
//# sourceMappingURL=post.services.d.ts.map