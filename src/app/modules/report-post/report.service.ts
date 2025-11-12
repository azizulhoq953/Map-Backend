import { Report } from "./report.model";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors"; 

export const reportPost = async (userId: string, postId: string, reason: string) => {
  if (!postId || !reason) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Post ID and reason are required");
  }

  try {
    const report = await Report.create({ user: userId, post: postId, reason });
    return report;
  } catch (error: any) {
    if (error.code === 11000) {
      throw new ApiError(StatusCodes.CONFLICT, "You have already reported this post");
    }
    throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Failed to report post");
  }
};