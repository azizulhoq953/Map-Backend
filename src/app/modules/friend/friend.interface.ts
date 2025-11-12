import { Model, Types } from "mongoose"

export type IFriend= {
    _id?: Types.ObjectId; 
    sender: Types.ObjectId;
    receiver: Types.ObjectId;
    posts?: Types.ObjectId[];
    status : "Pending" | "Accepted"
}

export type FriendModel = Model<IFriend, Record<string, unknown>>;