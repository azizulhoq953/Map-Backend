import { Model, Types } from "mongoose";

export type IComment = {
    _id?: string;
    user: Types.ObjectId;
    post: Types.ObjectId;
    text?: string;
    image?: string;
    icon?: string;
    type : "text" | "image" | "icon"
}

export type CommentModel = Model<IComment>;