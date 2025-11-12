import { Model, Types } from "mongoose";

export type IStory = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    text?: string;
    image?: string;
    video?: string;
    icon?: string;
    type : "text" | "image" | "icon" | "both"
}

export type StoryModel = Model<IStory>;