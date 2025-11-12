import { JwtPayload } from 'jsonwebtoken';
import { INotification } from './notification.interface';
import { Notification } from './notification.model';
import ApiError from '../../../errors/ApiErrors';
import { StatusCodes } from 'http-status-codes';

// get notifications
// const getNotificationFromDB = async (user: JwtPayload): Promise<INotification> => {

//     const result = await Notification.find({ receiver: user.id }).populate({
//         path: 'sender',
//         select: 'name profile',
//     });

//     const unreadCount = await Notification.countDocuments({
//         receiver: user.id,
//         read: false,
//     });

//     const data: any = {
//         result,
//         unreadCount
//     };

//     return data;
// };
interface INotificationResponse {
    result: INotification[];
    unreadCount: number;
}

const getNotificationFromDB = async (user: JwtPayload): Promise<INotificationResponse> => {
    try {
        // Fix: Use 'receiver' instead of 'sender' since your schema has 'receiver'
        const result = await Notification.find({ receiver: user.id })
            .populate({
                path: 'receiver', // This should match your schema field
                select: 'name profile',
            })
            .sort({ createdAt: -1 }); // Add sorting to get latest notifications first

        const unreadCount = await Notification.countDocuments({
            receiver: user.id,
            read: false,
        });

        const data: INotificationResponse = {
            result,
            unreadCount
        };

        return data;
    } catch (error) {
        console.error('Error fetching notifications:', error);
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch notifications');
    }
};

const getNotificationFromDBWithSender = async (user: JwtPayload): Promise<INotificationResponse> => {
    try {
        const result = await Notification.find({ receiver: user.id })
            .populate({
                path: 'receiver',
                select: 'name profile',
            })
            // If you have a sender field in your schema, uncomment below:
            // .populate({
            //     path: 'sender',
            //     select: 'name profile',
            // })
            .sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            receiver: user.id,
            read: false,
        });

        const data: INotificationResponse = {
            result,
            unreadCount
        };

        return data;
    } catch (error) {
        console.error('Error fetching notifications:', error);
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch notifications');
    }
};
// read notifications only for user
const readNotificationToDB = async (user: JwtPayload): Promise<INotification | undefined> => {

    const result: any = await Notification.updateMany(
        { receiver: user.id, read: false },
        { $set: { read: true } }
    );
    return result;
};

// get notifications for admin
const adminNotificationFromDB = async () => {
    const result = await Notification.find({ type: 'ADMIN' });
    return result;
};

// read notifications only for admin
const adminReadNotificationToDB = async (): Promise<INotification | null> => {
    const result: any = await Notification.updateMany(
        { type: 'ADMIN', read: false },
        { $set: { read: true } },
        { new: true }
    );
    return result;
};

export const NotificationService = {
    adminNotificationFromDB,
    getNotificationFromDB,
    readNotificationToDB,
    adminReadNotificationToDB,
    getNotificationFromDBWithSender
};
