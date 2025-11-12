import { Report } from "./report.model";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors"; // Or your custom error handler
import { reportPost } from "./report.service";
import { Request, Response } from "express";

export const reportPostController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { postId, reason } = req.body;

    const report = await reportPost(userId, postId, reason);

    res.status(201).json({
      success: true,
      message: "Post reported successfully",
      data: report,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong while reporting the post",
    });
  }
};
