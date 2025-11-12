import { Model, Types } from "mongoose";

export type ILike = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    post: Types.ObjectId;
};

export type LikeModel = Model<ILike, Record<string, unknown>>