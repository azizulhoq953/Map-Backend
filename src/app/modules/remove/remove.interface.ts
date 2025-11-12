import { Model, Types } from "mongoose";

export type IRemove = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    friend: Types.ObjectId;
};

export type RemoveModel = Model<IRemove, Record<string, unknown>>;