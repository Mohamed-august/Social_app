import { model, Schema, Types } from "mongoose";
import { IChat, Imessage } from "../../modules/chat/chat.types";

const messageSchema = new Schema<Imessage>(
  {
    content: {
      type: String,
      required: true,
    },
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  { timestamps: true },
);
const schema = new Schema<IChat>({
  messages: { type: [messageSchema] },
  participations: [Types.ObjectId],
  isGroup: {
    type: Boolean,
    default: false,
  },
  roomId: {
    type: String,
    required: function (this) {
      return this.isGroup ?? false;
    },
  },
});

export const chatModel = model("Chat", schema);
