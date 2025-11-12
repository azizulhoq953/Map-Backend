import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiErrors';
import { IUser } from '../user/user.interface';
import { User } from '../user/user.model';
import QueryBuilder from '../../../shared/QueryBuilder';
import { Transaction } from '../transaction/transaction.model';

const createAdminToDB = async (payload: IUser): Promise<IUser> => {
    const createAdmin: any = await User.create(payload);
    if (!createAdmin) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to create Admin');
    }
    if (createAdmin) {
        await User.findByIdAndUpdate(
            { _id: createAdmin?._id },
            { verified: true },
            { new: true }
        );
    }
    return createAdmin;
};

const deleteAdminFromDB = async (id: any): Promise<IUser | undefined> => {
    const isExistAdmin = await User.findByIdAndDelete(id);
    if (!isExistAdmin) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to delete Admin');
    }
    return;
};

const getAdminFromDB = async (): Promise<IUser[]> => {
    const admins = await User.find({ role: 'ADMIN' })
        .select('name email profile contact location');
    return admins;
};

const userStatistics = async (): Promise<{ users: any[] }> => {

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1); // Start of the current month
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1); // Start of the next month

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "July", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const users = Array.from(
        { length: 12 },
        (_, i) => ({
            month: months[i],
            total: 0
        })
    );

    const usersAnalytics = await User.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: {
                    day: { $dayOfMonth: "$createdAt" }
                },
                total: { $sum: 1 }
            }
        }
    ]);

    // Update usersArray with the calculated statistics
    usersAnalytics.forEach((stat: any) => {
        const dayIndex = parseInt(stat._id.day) - 1;
        if (dayIndex < users.length) {
            users[dayIndex].total = stat.total;
        }
    });

    return {
        users: users as { month: string; total: number; }[]
    };
}

const earningStatistics = async (): Promise<{ earnings: any[] }> => {

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1); // Start of the current month
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1); // Start of the next month

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "July", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const earnings = Array.from(
        { length: 12 },
        (_, i) => ({
            month: months[i],
            total: 0
        })
    );

    const earningsAnalytics = await Transaction.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lt: endDate }
            }
        },
        {
            $group: {
                _id: {
                    day: { $dayOfMonth: "$createdAt" }
                },
                total: { $sum: "$price" }
            }
        }
    ]);

    // Update usersArray with the calculated statistics
    earningsAnalytics.forEach((stat: any) => {
        const dayIndex = parseInt(stat._id.day) - 1;
        if (dayIndex < earnings.length) {
            earnings[dayIndex].total = stat.total;
        }
    });

    return {
        earnings: earnings as { month: string; total: number; }[]
    };
}

const userListFromDB = async (query: Record<string, any>): Promise<{ users: any[], pagination: any }> => {
    const result = new QueryBuilder(User.find({ role: "USER" }), query).paginate().search(['name', 'email']);
    const users = await result.queryModel;
    const pagination = await result.getPaginationInfo();
    return { users, pagination };
}


const countySummaryFromDB = async () =>{
    const totalUser = await User.countDocuments({role : {$nin : ["ADMIN", "SUPER-ADMIN"]}});
    const soldAvatarCount = await Transaction.countDocuments({});
    const earning = await Transaction.aggregate([
        {
            $match: {
            }
        },
        {
            $group: {
                _id: null,
                totalSold: { $sum: "$price" }
            }
        }
    ])

    return {totalUser, soldAvatarCount, earnings: earning[0]?.totalSold || 0}
}


const transactionListFromDB = async (query: Record<string, any>): Promise<{ transactions: any[], pagination: any }> => {
    const result = new QueryBuilder(Transaction.find(), query).paginate();
    const transactions = await result.queryModel.populate("user", "name profile email occupation").populate("icon", "avatar");
    const pagination = await result.getPaginationInfo();
    return { transactions, pagination };
}

export const AdminService = {
    createAdminToDB,
    deleteAdminFromDB,
    getAdminFromDB,
    userStatistics,
    earningStatistics,
    userListFromDB,
    countySummaryFromDB,
    transactionListFromDB
};
