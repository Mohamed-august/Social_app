"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleReactionPipeline = exports.reactionsSummary = void 0;
const post_types_1 = require("../../modules/post/post.types");
// count per reaction name, e.g. { like: 3, love: 1 }
const reactionsSummary = (reactions) => {
    const summary = {};
    for (const { type } of reactions) {
        const name = post_types_1.ReactionEnum[type];
        summary[name] = (summary[name] ?? 0) + 1;
    }
    return summary;
};
exports.reactionsSummary = reactionsSummary;
const toggleReactionPipeline = (userId, reaction) => {
    return [
        {
            $set: {
                reactions: {
                    $let: {
                        // old documents may not have the field yet
                        vars: { reactions: { $ifNull: ["$reactions", []] } },
                        in: {
                            $cond: [
                                // react not found -> add it at the end
                                { $not: [{ $in: [userId, "$$reactions.userId"] }] },
                                {
                                    $concatArrays: ["$$reactions", [{ userId, type: reaction }]],
                                },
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
                                                                { userId: "$$this.userId", type: reaction },
                                                            ],
                                                        },
                                                    ],
                                                },
                                            },
                                        },
                                        cond: { $ne: ["$$this", null] },
                                    },
                                },
                            ],
                        },
                    },
                },
            },
        },
    ];
};
exports.toggleReactionPipeline = toggleReactionPipeline;
//# sourceMappingURL=reactions.utils.js.map