import { model, Schema } from "mongoose";
import { IPost, PostModel } from "./post.interface";

const postSchema = new Schema<IPost, PostModel>(
    {
        user: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        text: { type: String },
        icon: { type: String },
        image: { type: String },
        video: { type: String },
        type: { 
            type: String, 
            enum: ["text", "image", "video", "icon", "both"],
            default : "text" 
        }
    },
    { timestamps: true }
);


export const Post = model<IPost, PostModel>("Post", postSchema);