import { Model, Types } from "mongoose";

export type IPost = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    text: string;
    image: string;
    icon: string;
    video: string;
    type : "text" | "image" | "video" | "icon" | "both"
};

export type PostModel = Model<IPost, Record<string, unknown>>;