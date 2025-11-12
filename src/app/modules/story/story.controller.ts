import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { StoryService } from "./story.service";
import sendResponse from "../../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";

const createStory = catchAsync(async (req: Request, res: Response) => {

    const result = await StoryService.createStoryToDB(req.body);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Story created successfully",
        data: result,
    });
});

const getAllStory = catchAsync(async (req: Request, res: Response) => {

    const result = await StoryService.getAllStoryFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Story retrieved successfully",
        data: result.stories,
        pagination: result.pagination
    });
});

const deleteStory = catchAsync(async (req: Request, res: Response) => {

    const result = await StoryService.deleteStoryToDB(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Story deleted successfully",
        data: result
    });
});

const getStoryDetails = catchAsync(async (req: Request, res: Response) => {

    const result = await StoryService.storyDetailsFromDB(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Story retrieved successfully",
        data: result
    });
});

export const StoryController = {
    createStory,
    getAllStory,
    deleteStory,
    getStoryDetails
}