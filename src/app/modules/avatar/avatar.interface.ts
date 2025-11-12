import { Model, Types } from "mongoose"

export type IAvatar = {
    _id?: Types.ObjectId;
    avatar: string;
    price: number;
    type: "Paid" | "Free";
}

export type AvatarModel = Model<IAvatar, Record<string, any>>;