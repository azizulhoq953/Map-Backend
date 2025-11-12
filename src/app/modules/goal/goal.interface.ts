import { Model, Types } from "mongoose"

export type IGoal = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    title: string;
    date: string;
    time: string;
    details: string;
}

export type GoalModel = Model<IGoal, Record<string, any>>;