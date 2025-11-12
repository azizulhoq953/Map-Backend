import { model, Schema } from "mongoose";
import { FriendModel, IFriend } from "./friend.interface";

const friendSchema = new Schema<IFriend>(
    {
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        receiver: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status : {
            type: String,
            enum: ["Pending", "Accepted"],
            default: "Pending"
        },
        posts: {
            type: Schema.Types.ObjectId,
            ref: "Post",
        },
    },
    {timestamps: true}
);

export const Friend: FriendModel = model<IFriend, FriendModel>("Friend", friendSchema)