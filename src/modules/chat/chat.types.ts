import { Types } from "mongoose";

export interface Imessage {
  content: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
export interface IChat {
  participations: Types.ObjectId;
  messages: Imessage[];
  createdAt: Date;
  updatedAt: Date;
  isGroup: boolean;
  roomId: string;
}
