import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { GoalService } from "./goal.service";
import { IGoal } from "./goal.interface";

const insertGoal = catchAsync(async (req: Request, res: Response) => {

    const payload = {
        user: req.user.id,
        ...req.body
    } as IGoal

    const result = await GoalService.insertGoalInDB(payload);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Goal set Successfully",
        data: result
    });
})

const goalsList = catchAsync(async (req: Request, res: Response) => {

    const result = await GoalService.goalsFromDB(req.user, req.query);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Goal data retrieved Successfully",
        data: result
    });
})

const deleteGoal = catchAsync(async (req: Request, res: Response) => {
    await GoalService.deleteGoalFromDB(req.params.id);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Goal Deleted Successfully"
    });
})

export const GoalController = {
    insertGoal,
    goalsList,
    deleteGoal
}