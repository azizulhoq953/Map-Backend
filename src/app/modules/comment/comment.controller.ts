import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";
import { CommentService } from "./comment.service";


const insertComment = catchAsync(async(req:Request, res:Response)=>{
    const result = await CommentService.insertCommentInDB(req.body);

    sendResponse(res, {
        statusCode : StatusCodes.OK,
        success: true,
        message: "Comment Created Successfully",
        data: result
    })
})

export  const CommentController = {insertComment}