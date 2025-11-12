import { Model, Types } from 'mongoose';

export type IGroup = {
    _id?: Types.ObjectId;
    participants: [Types.ObjectId];
    admin: Types.ObjectId;
    name: string;
}

export type GroupModel = Model<IGroup, Record<string, unknown>>;