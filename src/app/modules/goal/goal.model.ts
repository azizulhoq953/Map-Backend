import { Schema, model } from "mongoose";
import { GoalModel, IGoal } from "./goal.interface";

const goalSchema = new Schema<IGoal>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: { type: String, required: true },
        date: { type: String, required: true },
        time: { type: String, required: true },
        details: { type: String, required: true }
    },
    { timestamps : true }
);

export const Goal = model<IGoal, GoalModel>("Goal", goalSchema);