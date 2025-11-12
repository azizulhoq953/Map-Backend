import { Schema, model } from "mongoose";

const reportSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    reason: { type: String, required: true },
  },
  { timestamps: true }
);

// Prevent duplicate report by same user on same post
reportSchema.index({ user: 1, post: 1 }, { unique: true });

export const Report = model("Report", reportSchema);
