import { Schema } from "mongoose";
import { ReactionEnum, type IPost, type IReaction } from "../../modules/post/post.types";
export declare const reactionSchema: Schema<IReaction, import("mongoose").Model<IReaction, any, any, any, any, any, IReaction & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, IReaction, import("mongoose").Document<unknown, {}, IReaction, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<IReaction & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    userId?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, IReaction, import("mongoose").Document<unknown, {}, IReaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<IReaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
    type?: import("mongoose").SchemaDefinitionProperty<ReactionEnum, IReaction, import("mongoose").Document<unknown, {}, IReaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<IReaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>>;
}, IReaction>;
export declare const postModel: import("mongoose").Model<IPost, {}, {}, {}, import("mongoose").Document<unknown, {}, IPost, {}, import("mongoose").DefaultSchemaOptions> & IPost & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IPost & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=post.model.d.ts.map