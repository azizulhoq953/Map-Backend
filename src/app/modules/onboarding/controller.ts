import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { FaqService } from "../faq/faq.service";
import { Request, Response } from "express";
import { OnboardingService } from "./service";
import ApiError from "../../../errors/ApiErrors";
import { StatusCodes } from "http-status-codes/build/cjs/status-codes";

const crteateOnboarding = catchAsync(async (req: Request, res: Response) => {
  console.log('Request body:', req.body);

  const userId = req.user?.id; 

  if (!userId) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'User ID not found in token');
  }

  const payload = {
    ...req.body,
    userId,
  };

  const result = await OnboardingService.createOnboarding(payload);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Onboarding Created Successfully',
    data: result,
  });
});

const getOnboarding = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'User ID not found in token');
  }

  const result = await OnboardingService.getOnboarding(userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Onboarding retrieved Successfully',
    data: result,
  });
});

export const OnboardingController = {
    crteateOnboarding,
    getOnboarding
};