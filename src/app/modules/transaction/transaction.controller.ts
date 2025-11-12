import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { TransactionService } from "./transaction.service";
import sendResponse from "../../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";

const makePayment = catchAsync(async (req: Request, res: Response) => {

    const result = await TransactionService.makePayment(req.user, req.body);

    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: 'Payment made successfully',
        data: result
    });
});

const myAvatar = catchAsync(async (req: Request, res: Response) => {

    const result = await TransactionService.myAvatarFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: 'Payment made successfully',
        data: result.avatars,
        pagination: result.pagination
    });
});


export const TransactionController = {
    makePayment,
    myAvatar
}