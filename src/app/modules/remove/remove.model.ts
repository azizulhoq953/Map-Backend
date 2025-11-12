import { model, Schema } from "mongoose";
import { IRemove, RemoveModel } from "./remove.interface";

const removeSchema = new Schema<IRemove, RemoveModel>(
    {
        user: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        friend: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: "User"
        }
    },
    { timestamps: true }
);


export const Remove = model<IRemove, RemoveModel>("Remove", removeSchema);