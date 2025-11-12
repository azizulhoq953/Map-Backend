import express, { NextFunction, Request, Response } from "express";
import auth from "../../middlewares/auth";
import { USER_ROLES } from "../../../enums/user";
import { PaymentController } from "./payment.controller";
const router = express.Router();

router.post("/",
    auth(USER_ROLES.USER),
    async( req: Request, res: Response, next: NextFunction) => {
        try {
            const { price, ...otherPayload } = req.body;
            req.body = {
                price: Number(price),
                ...otherPayload
            }
            next();
        } catch (error) {
            res.status(500).json({ message: "Failed to convert string to number" });   
        }
    },
    PaymentController.createPaymentCheckout
)

export const PaymentRoutes = router;