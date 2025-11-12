import { ClientSession } from "mongoose";
import { INotification } from "../app/modules/notification/notification.interface";
import { Notification } from "../app/modules/notification/notification.model";


export const sendNotifications = async (data:INotification, session: ClientSession):Promise<INotification> =>{

    const [result] = await Notification.create([data], { session });

    //@ts-ignore
    const socketIo = global.io;

    if (socketIo) {
        socketIo.emit(`get-notification::${data?.receiver}`, result);
    }

    return result;
}