import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { AvatarService } from "./avatar.service";

const avatars = catchAsync(async (req: Request, res: Response) => {

    const result = await AvatarService.avatarsFromDB(req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Avatar Data Retrieve Successfully",
        data: result
    });
});

const createAvatar = catchAsync(async (req: Request, res: Response) => {

    const result = await AvatarService.createAvatarInDB(req.body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Avatar Created Successfully",
        data: result
    });
});

const updateAvatar = catchAsync(async (req: Request, res: Response) => {

    const result = await AvatarService.updateAvatarFromDB(req.params.id, req.body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Avatar Updated Successfully",
        data: result
    });
});



export const AvatarController = {
    avatars,
    createAvatar,
    updateAvatar
}