import { Model, Types } from 'mongoose';

export type IMessage = {
  chatId: Types.ObjectId;
  sender: Types.ObjectId;
  text?: string;
  image?: string;
  icon?: string;
  video?: string;
  type : "text" | "image" | "video" | "icon" | "both"
};

export type MessageModel = Model<IMessage, Record<string, unknown>>;