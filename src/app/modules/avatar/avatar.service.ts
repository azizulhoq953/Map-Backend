import { IAvatar } from "./avatar.interface";
import { Avatar } from "./avatar.model";
import QueryBuilder from "../../../shared/QueryBuilder";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import mongoose from "mongoose";

const avatarsFromDB = async (query: Record<string, any>):
    Promise<{ avatars: IAvatar[], pagination: any }> => {

    const result = new QueryBuilder(Avatar.find(), query).paginate();
    const avatars = await result.queryModel.select("avatar type price");
    const pagination = await result.getPaginationInfo();

    return { avatars, pagination }
}

const createAvatarInDB = async (payload: IAvatar) :Promise<IAvatar> => {
    const avatar = await Avatar.create(payload);
    if(!avatar){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create avatar");
    }
    return avatar;
}


const updateAvatarFromDB = async (id: string, payload: IAvatar) :Promise<IAvatar> => {

    if(payload?.type !== "Free" && payload?.type !== "Paid"){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Type is required");
    }

    if(!mongoose.Types.ObjectId.isValid(id)){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid ID");
    }

    const avatar = await Avatar.findByIdAndUpdate(
        id, 
        {
            $set: {type : payload?.type}
        }, 
        { new: true }
    );

    if(!avatar){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to update avatar");
    }
    return avatar;
}

export const AvatarService = {
    avatarsFromDB,
    createAvatarInDB,
    updateAvatarFromDB
}