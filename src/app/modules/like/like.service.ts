import { ILike } from "./like.interface";
import ApiError from "../../../errors/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { Like } from "./like.model";


const toggleLikeToDB = async (payload: ILike): Promise<string> => {


    // Check if a like already exists
    const isExist = await Like.findOne({user: payload.user, post: payload.post});

    if (isExist) {
        await Like.findByIdAndDelete(isExist._id);
        return "UnLiked Successfully";
    } else {
        const result = await Like.create(payload);

        if (!result) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to Like");
        }

        return "Liked Successfully";
    }
};


export const LikeService = { toggleLikeToDB }