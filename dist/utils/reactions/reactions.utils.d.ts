import type { PipelineStage, Types } from "mongoose";
import { ReactionEnum, type IReaction } from "../../modules/post/post.types";
export declare const reactionsSummary: (reactions: IReaction[]) => Partial<Record<"angry" | "haha" | "like" | "love" | "sad" | "wow", number>>;
export declare const toggleReactionPipeline: (userId: Types.ObjectId, reaction: ReactionEnum) => PipelineStage.Set[];
//# sourceMappingURL=reactions.utils.d.ts.map