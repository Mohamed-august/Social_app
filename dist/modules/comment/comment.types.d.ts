import type { HydratedDocument, Types } from "mongoose";
import type { IReaction } from "../post/post.types";
export interface IComment {
    content?: string;
    attachment?: string;
    postId: Types.ObjectId;
    commentId?: Types.ObjectId;
    createdBy: Types.ObjectId;
    tags: Types.ObjectId[];
    reactions: IReaction[];
    updatedBy?: Types.ObjectId;
    deletedAt?: Date;
    deletedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export type HComment = HydratedDocument<IComment>;
//# sourceMappingURL=comment.types.d.ts.map