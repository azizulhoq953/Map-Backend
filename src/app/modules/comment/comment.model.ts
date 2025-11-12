import { model, Schema } from "mongoose";
import { CommentModel, IComment } from "./comment.interface";

const commentSchema = new Schema<IComment, CommentModel>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        post: {
            type: Schema.Types.ObjectId,
            ref: "Post",
            required: true,
        },
        text: {
            type: String,
            required: false
        },
        image: {
            type: String,
            required: false
        },
        icon: {
            type: String,
            required: false
        },
        type: {
            type: String,
            enum: ["text", "image", "icon"],
            default: "text"
        }

    },
    { timestamps: true }
);


export const Comment = model<IComment, CommentModel>("Comment", commentSchema);