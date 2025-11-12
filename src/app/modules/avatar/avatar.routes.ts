import express, { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { AvatarController } from './avatar.controller';
import fileUploadHandler from '../../middlewares/fileUploaderHandler';
import { getSingleFilePath } from '../../../shared/getFilePath';
import validateRequest from '../../middlewares/validateRequest';
import { avatarZodSchema } from './avatar.validation';
const router = express.Router();


router.route('/')
    .post(
        auth(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN),
        fileUploadHandler(),
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { price, ...otherPayload } = req.body;
                const avatar = getSingleFilePath(req.files, "icon");
                req.body = {
                    avatar,
                    price: price ? Number(price) : 0,
                    ...otherPayload
                }
                next();
                
            } catch (error) {
                res.status(500).json({ message: "Invalid Image upload" });
            }
        },
        validateRequest(avatarZodSchema),
        AvatarController.createAvatar
    )
    .get(
        auth(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN),
        AvatarController.avatars
    );


router.route('/:id')
    .patch(
        auth(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN),
        fileUploadHandler(),
        AvatarController.updateAvatar
    );

export const AvatarRoutes = router;