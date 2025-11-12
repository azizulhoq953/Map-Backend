import { model, Schema } from "mongoose";
import { AvatarModel, IAvatar } from "./avatar.interface";

const avatarSchema = new Schema<IAvatar, AvatarModel>(
    {
        avatar: { type: String, required: true },
        price: { type: Number, required: false, default: 0 },
        type: {
            type: String,
            enum: ["Paid", "Free"],
            required: true
        },
    },
    { timestamps: true }
);

export const Avatar = model<IAvatar, AvatarModel>("Avatar", avatarSchema);