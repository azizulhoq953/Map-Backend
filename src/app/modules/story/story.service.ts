import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import { IStory } from "./story.interface";
import { Story } from "./story.model";
import unlinkFile from "../../../shared/unlinkFile";
import mongoose from "mongoose";
import QueryBuilder from "../../../shared/QueryBuilder";
import { JwtPayload } from "jsonwebtoken";

const createStoryToDB = async (payload: IStory): Promise<IStory> => {

  const createStory: IStory = await Story.create(payload);
  if (!createStory) {
    unlinkFile(payload.image!)
    throw new ApiError(StatusCodes.OK, "Failed to Upload Story");
  }

  return createStory;
};


const getAllStoryFromDB = async (user:JwtPayload, query: Record<string, any>): Promise<{stories:IStory[], pagination: any}> => {
  const result = new QueryBuilder(Story.find({ user: {$ne: user.id} }), query).paginate();
  const stories = await result.queryModel.populate("user", "name profile");
  const pagination = await result.getPaginationInfo();

  return {stories, pagination}
  
};

const updateStoryToDB = async (id: string, payload: IStory): Promise<IStory | {}> => {

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(StatusCodes.NOT_ACCEPTABLE, "Invalid ")
  }

  const isStoryExist: any = await Story.findById(id);

  if (payload.image) {
    unlinkFile(isStoryExist?.image);
  }

  const banner: any = await Story.findOneAndUpdate({ _id: id }, payload, { new: true });
  return banner;
};

const deleteStoryToDB = async (id: string): Promise<IStory | undefined> => {

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(StatusCodes.NOT_ACCEPTABLE, "Invalid ")
  }

  const isStoryExist: any = await Story.findById({ _id: id });

  //delete from folder
  if (isStoryExist) {
    unlinkFile(isStoryExist?.image);
  }

  //delete from database
  await Story.findByIdAndDelete(id);
  return;
};


const storyDetailsFromDB = async (id: string): Promise<IStory | undefined> => {

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(StatusCodes.NOT_ACCEPTABLE, "Invalid ")
  }

  const isStoryExist: any = await Story.findById({ _id: id }).lean();
  return isStoryExist;
};


export const StoryService = {
  createStoryToDB,
  getAllStoryFromDB,
  updateStoryToDB,
  deleteStoryToDB,
  storyDetailsFromDB
}