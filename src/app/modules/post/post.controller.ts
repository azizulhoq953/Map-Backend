import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { PostService } from "./post.service";
import sendResponse from "../../../shared/sendResponse";
import {deletePostById} from "./post.service"
import {Notification} from "../notification/notification.model"; // Adjust the path as needed
const insertComment = catchAsync(async (req: Request, res: Response) => {
    const result = await PostService.insertPostInDB(req.body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Post Posted Successfully",
        data: result,
    });
})

const getPost  = catchAsync(async (req: Request, res: Response) => {
    const result = await PostService.getPostFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Post Posted Successfully",
        data: result.posts,
        pagination: result.pagination
    });
})

const postDetails  = catchAsync(async (req: Request, res: Response) => {
    const result = await PostService.postDetailsFromDB(req.user, req.params.id, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Post Details Retrieved Successfully",
        data: result
    });
})

export const deletePostController = async (req: Request, res: Response) => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id; // Optional user check

    await deletePostById(postId, userId);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

export const PostController = {
    insertComment,
    getPost,
    postDetails,
    deletePostController
}