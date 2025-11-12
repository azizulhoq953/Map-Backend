import { StatusCodes } from "http-status-codes";
import { JwtPayload } from "jsonwebtoken";
import ApiError from "../../../errors/ApiErrors";
import stripe from "../../../config/stripe";
import { Avatar } from "../avatar/avatar.model";
import mongoose from "mongoose";

// create payment intent;
const createPaymentCheckoutToStripe = async (user: JwtPayload, payload: any) => {

    const session = await mongoose.startSession(); // Use transactions for consistency
    session.startTransaction();

    try {
        const { price, icon, avatar } = payload;

        if (typeof price !== "number" || price <= 0) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid price amount");
        }

        // Stripe expects amounts in cents
        const amount = Math.trunc(price * 100);

        // Create a checkout session
        const stripeSession = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: "Buy a sticker",
                            images: [icon],
                        },
                        unit_amount: amount,
                    },
                    quantity: 1,
                },
            ],
            customer_email: user?.email,
            success_url: "http://192.168.10.102:6001/api/v1/success",
            cancel_url: "http://192.168.10.102:6001/api/v1/errors",
        });

        if (!session) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create Payment Checkout");
        }
        const date = new Date()
        const txid = "txid" + date.getTime() + date.getDate() + date.getMonth() + date.getFullYear();

        await Avatar.create({
            user: user?.id,
            avatar: avatar,
            session: stripeSession?.id,
            txid
        })

        await session.commitTransaction();
        session.endSession();

        return stripeSession?.url;

    } catch (error: any) {
        await session.abortTransaction();
        session.endSession();
        throw new Error(`Failed to delete user account: ${error.message}`);
    }
};

export const PaymentService = {
    createPaymentCheckoutToStripe
};