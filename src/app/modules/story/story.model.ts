import { model, Schema } from "mongoose";
import { IStory, StoryModel } from "./story.interface";

const storySchema = new Schema<IStory, StoryModel>(
    {
        user: {
            type : Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        text: { type: String},
        image: {type: String},
        icon: {type: String},
        video: {type: String},
        type : { 
            type: String, 
            enum: ["text", "image", "icon", "both"],
            default : "text" 
        }
    },
    {timestamps: true}
)

export const Story: StoryModel = model<IStory, StoryModel>("Story", storySchema);