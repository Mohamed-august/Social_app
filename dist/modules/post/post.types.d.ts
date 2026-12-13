import type { HydratedDocument, Types } from "mongoose";
export declare enum PostAvailabilityEnum {
    public = 0,
    friends = 1,
    onlyMe = 2
}
export declare enum ReactionEnum {
    like = 0,
    love = 1,
    haha = 2,
    wow = 3,
    sad = 4,
    angry = 5
}
export interface IReaction {
    userId: Types.ObjectId;
    type: ReactionEnum;
}
export interface IPost {
    content?: string;
    attachments: string[];
    createdBy: Types.ObjectId;
    tags: Types.ObjectId[];
    reactions: IReaction[];
    availability: PostAvailabilityEnum;
    allowComments: boolean;
    updatedBy?: Types.ObjectId;
    deletedAt?: Date;
    deletedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export type HPost = HydratedDocument<IPost>;
//# sourceMappingURL=post.types.d.ts.map