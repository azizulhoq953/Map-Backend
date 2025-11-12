import { StatusCodes } from 'http-status-codes';
import Stripe from 'stripe';
import { Avatar } from '../modules/avatar/avatar.model';
import stripe from '../../config/stripe';
import ApiError from '../../errors/ApiErrors';

export const handleCheckoutSession = async (data: Stripe.Checkout.Session) => {

    // Retrieve the subscription from Stripe
    const session = await stripe.checkout.sessions.retrieve(data?.id);

    if (session.payment_status === "paid") {
        await Avatar.findOneAndUpdate(
            { session: session.id },
            { paymentStatus: "Paid" },
            { new: true }
        );
    } else {
        throw new ApiError(StatusCodes.NOT_FOUND, `Payment Checkout Session not found.`);
    }
}