import { model, Schema } from "mongoose";
import { ILike, LikeModel } from "./like.interface";

const likesSchema = new Schema<ILike>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        post: {
            type: Schema.Types.ObjectId,
            ref: "Post",
            required: false,
        },
    },
    {
        timestamps: true
    }
);

export const Like: LikeModel = model<ILike, LikeModel>("Like", likesSchema);