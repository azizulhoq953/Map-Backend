import mongoose from "mongoose";
import { IComment } from "./comment.interface";
import { Comment } from "./comment.model";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";

const insertCommentInDB = async (payload: IComment): Promise<IComment> => {

    console.log(payload)

    if (!mongoose.Types.ObjectId.isValid(payload.post)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Post ID")
    }


    const result = await Comment.create(payload);
    if (!result) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed To create Comment")
    }
    return result;
};


export const CommentService = { insertCommentInDB }