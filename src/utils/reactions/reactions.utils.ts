import type { PipelineStage, Types } from "mongoose"
import { ReactionEnum, type IReaction } from "../../modules/post/post.types"


// count per reaction name, e.g. { like: 3, love: 1 }
export const reactionsSummary = (reactions: IReaction[]) => {
    const summary: Partial<Record<keyof typeof ReactionEnum, number>> = {}
    for (const { type } of reactions) {
        const name = ReactionEnum[type] as keyof typeof ReactionEnum
        summary[name] = (summary[name] ?? 0) + 1
    }
    return summary
}

export const toggleReactionPipeline = (userId: Types.ObjectId, reaction: ReactionEnum): PipelineStage.Set[] => {
    return [{
        $set: {
            reactions: {
                $let: {
                    // old documents may not have the field yet
                    vars: { reactions: { $ifNull: ["$reactions", []] } },
                    in: {
                        $cond: [
                            // react not found -> add it at the end
                            { $not: [{ $in: [userId, "$$reactions.userId"] }] },
                            { $concatArrays: ["$$reactions", [{ userId, type: reaction }]] },

                            // react found -> go over every react:
                            //   same type      -> null (removed by the $filter below)
                            //   different type -> replaced with the new type
                            //   not this user  -> kept as is
                            {
                                $filter: {
                                    input: {
                                        $map: {
                                            input: "$$reactions",
                                            in: {
                                                $cond: [
                                                    { $ne: ["$$this.userId", userId] },
                                                    "$$this",
                                                    {
                                                        $cond: [
                                                            { $eq: ["$$this.type", reaction] },
                                                            null,
                                                            { userId: "$$this.userId", type: reaction }
                                                        ]
                                                    }
                                                ]
                                            }
                                        }
                                    },
                                    cond: { $ne: ["$$this", null] }
                                }
                            }
                        ]
                    }
                }
            }
        }
    }]
}