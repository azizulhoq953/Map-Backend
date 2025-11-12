import { StatusCodes } from "http-status-codes";
import { ITransaction } from "./transaction.interface";
import { Transaction } from "./transaction.model";
import ApiError from "../../../errors/ApiErrors";
import mongoose from "mongoose";
import { sendNotifications } from "../../../helpers/notificationsHelper";
import stripe from "../../../config/stripe";
import { JwtPayload } from "jsonwebtoken";
import { Avatar } from "../avatar/avatar.model";
import { generateTxid } from "../../../util/generateTxid";
import QueryBuilder from "../../../shared/QueryBuilder";
import { IAvatar } from "../avatar/avatar.interface";

const makePayment = async (user: JwtPayload, payload: ITransaction) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const icon = await Avatar.findOne({ _id: payload.icon });
        if (!icon) {
            throw new ApiError(StatusCodes.NOT_FOUND, `Icon not found.`);
        }
        const stripeSession = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: `Icon Purchase Payment`,
                        },
                        unit_amount: Math.trunc(Number(icon?.price) * 100),
                    },
                    quantity: 1,
                },
            ],
            customer_email: user?.email,
            success_url: "http://10.0.80.75:6001/success",
            cancel_url: "http://10.0.80.75:6001/errors",
        });

        if (!stripeSession) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create Stripe session");
        }

        const transactionPayload = {
            user: user?.id,
            icon: icon?._id,
            txid: generateTxid(),
            price: icon?.price
        };

        const transaction: ITransaction & {_id: mongoose.Types.ObjectId} = (await Transaction.create([transactionPayload], { session }))[0];
        if (!transaction) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create transaction record");
        }

        // Send notifications
        const data = {
            text: "Someone made a payment for icon purchase",
            type: "ADMIN" as const,
            referenceId: transaction?._id as mongoose.Types.ObjectId,
            screen: "TRANSACTION" as const,
        };
        await sendNotifications(data, session);

        await session.commitTransaction();
        session.endSession();

        return stripeSession?.url;

    } catch (error: any) {
        await session.abortTransaction();
        session.endSession();
        throw new ApiError(StatusCodes.BAD_REQUEST, error);
    }
};


const myAvatarFromDB = async (user: JwtPayload, query: Record<string, any>): Promise<{ avatars: IAvatar[], pagination: any }> => {

    const result = new QueryBuilder(Avatar.find(), query).paginate().filter();
    const avatar = await result.queryModel.select("avatar type price type").lean();
    const pagination = await result.getPaginationInfo();

    const myAvatar = await Promise.all(avatar.map(async (avatar: IAvatar) => {
        const purchase = await Transaction.findOne({ user: user.id, icon: avatar._id });
        return {
            ...avatar,
            purchase: !!purchase
        }
    }));

    return { avatars: myAvatar, pagination };
}

export const TransactionService = {
    makePayment,
    myAvatarFromDB
}
