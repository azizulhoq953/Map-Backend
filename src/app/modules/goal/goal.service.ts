import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import { IGoal } from "./goal.interface";
import { Goal } from "./goal.model";
import { JwtPayload } from "jsonwebtoken";
import QueryBuilder from "../../../shared/QueryBuilder";
import mongoose from "mongoose";

const insertGoalInDB = async (payload: IGoal): Promise<IGoal>=>{
    const goal = await Goal.create(payload);
    if(!goal){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to set Goal");
    }
    return goal;
}

const goalsFromDB = async (user:JwtPayload, query: Record<string, any>): Promise<any>=>{

    const result = new QueryBuilder(Goal.find({user: user.id}), query).paginate().filter();
    const goals = await result.queryModel;
    const pagination = await result.getPaginationInfo();

    // Extracting unique dates
    const dates = await Goal.find({user: user.id}).distinct('date');

    const data = { goals, dates, pagination };
    return  data
}


const deleteGoalFromDB = async (id: string): Promise<IGoal>=>{

    if(!mongoose.Types.ObjectId.isValid(id)){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Target User ID");
    }

    const deleteGoal = await Goal.findByIdAndDelete(id);

    if(!deleteGoal){
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to deleted Goal");
    }

    return deleteGoal
}

export const GoalService = {
    goalsFromDB,
    insertGoalInDB,
    deleteGoalFromDB
}
