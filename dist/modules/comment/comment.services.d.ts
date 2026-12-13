import type { Types } from "mongoose";
import type { HUser } from "../user/user.types";
import type { IComment } from "./comment.types";
import type { createCommentData, paginationData, reactCommentData, updateCommentData } from "./comment.validation";
declare class CommentService {
    private commentRepo;
    private readonly populate;
    private uploadAttachment;
    private findComment;
    private list;
    private create;
    createComment(user: HUser, postId: string, data: createCommentData, file?: Express.Multer.File): Promise<{
        data: {
            comment: import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    replyComment(user: HUser, postId: string, commentId: string, data: createCommentData, file?: Express.Multer.File): Promise<{
        data: {
            comment: import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    listComments(user: HUser, postId: string, pagination: paginationData): Promise<{
        data: {
            comments: (import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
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
    listReplies(user: HUser, postId: string, commentId: string, pagination: paginationData): Promise<{
        data: {
            comments: (import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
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
    getComment(user: HUser, postId: string, commentId: string): Promise<{
        data: {
            comment: import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    updateComment(user: HUser, postId: string, commentId: string, data: updateCommentData, file?: Express.Multer.File): Promise<{
        data: {
            comment: import("mongoose").Document<unknown, {}, IComment, {}, import("mongoose").DefaultSchemaOptions> & IComment & {
                _id: Types.ObjectId;
            } & {
                __v: number;
            } & {
                id: string;
            };
        };
    }>;
    deleteComment(user: HUser, postId: string, commentId: string): Promise<{
        data: {};
    }>;
    react(user: HUser, postId: string, commentId: string, { reaction }: reactCommentData): Promise<{
        data: {
            reaction: import("../post/post.types").ReactionEnum | null;
            reactionsCount: number;
            summary: Partial<Record<"angry" | "haha" | "like" | "love" | "sad" | "wow", number>>;
        };
    }>;
}
export declare const commentServices: CommentService;
export {};
//# sourceMappingURL=comment.services.d.ts.map