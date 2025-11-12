import express, { Request, Response, NextFunction } from 'express';
import auth from '../../middlewares/auth';
import { USER_ROLES } from '../../../enums/user';
import { RemoveController } from './remove.controller';
const router = express.Router();


router.post('/',
    auth(USER_ROLES.USER),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = {
                user: req.user.id,
                ...req.body
            }

            next();
        } catch (error) {
            res.status(500).json({ message: "Failed to remove friend" });
        }
    },
    RemoveController.insertRemove
);

export const RemoveRoutes = router;