import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import { OnboardingData } from "./interface";
import  {Boarding}  from "./models";

const createOnboarding = async (payload: OnboardingData): Promise<OnboardingData> => {
  console.log('Service payload:', payload);
  const boarding = await Boarding.create({
    ...payload,
    daysOfWeek: Array.isArray(payload.daysOfWeek) ? payload.daysOfWeek : [],
    equipment: Array.isArray(payload.equipment) ? payload.equipment : [],
    ruckingAbility: Array.isArray(payload.ruckingAbility) ? payload.ruckingAbility : [],
    goal: Array.isArray(payload.goal) ? payload.goal : []
  });
  return boarding;
};


const getOnboarding = async (userId: string): Promise<OnboardingData | null> => {
  const onboarding = await Boarding.findOne({ userId });
  if (!onboarding) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Onboarding data not found');
  }
  return onboarding;
};


export const OnboardingService = { createOnboarding, getOnboarding };