
import express, { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { TransactionController } from './transaction.controller';
const router = express.Router();

router.route('/')
    .post(
        auth(USER_ROLES.USER),
        async(req: Request, res: Response, next: NextFunction) => {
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
        TransactionController.makePayment
    )
    .get(
        auth(USER_ROLES.USER),
        TransactionController.myAvatar
    )

export const TransactionRoutes = router;    