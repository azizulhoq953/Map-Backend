import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { RemoveService } from "./remove.service";

const insertRemove = catchAsync(async (req: Request, res: Response) => {
    const result = await RemoveService.insertRemoveInDB(req.body);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Remove Friend Successfully",
        data: result,
    });
})

export const RemoveController = {
    insertRemove   
}