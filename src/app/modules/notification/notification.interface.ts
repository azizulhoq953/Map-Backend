import { Model, Types } from 'mongoose';

export type INotification = {
    text: string;
    receiver?: Types.ObjectId;
    sender?: Types.ObjectId;
    read?: boolean;
    referenceId: Types.ObjectId;
    screen: "RESERVATION" | "CHAT" | "TRANSACTION" | "FRIEND";
    type?: "ADMIN";
};

export type NotificationModel = Model<INotification>;