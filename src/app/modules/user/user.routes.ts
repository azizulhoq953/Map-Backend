import express, { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import { UserController } from './user.controller';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import fileUploadHandler from '../../middlewares/fileUploaderHandler';
import { getSingleFilePath } from '../../../shared/getFilePath';
import { AuthValidation } from '../auth/auth.validation';
const router = express.Router();

router.get(
    '/profile',
    auth(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN, USER_ROLES.USER),
    UserController.getUserProfile
);

router
    .route('/')
    .post(
        UserController.createUser
    )
    .patch(
        auth(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN, USER_ROLES.USER),
        fileUploadHandler(),
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                const profile = getSingleFilePath(req.files, "image");
                req.body = { profile, ...req.body }
                next();
            } catch (error) {
                res.status(500).json({ message: "Invalid Image upload" });
            }
        },
        UserController.updateProfile
    );


router.post(
    '/change-password',
    auth(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN, USER_ROLES.USER),
    validateRequest(AuthValidation.createChangePasswordZodSchema),
    UserController.changePassword
);


router.delete(
    '/delete-account',
    auth(USER_ROLES.ADMIN,USER_ROLES.USER),
    UserController.deleteUser
);

router.post('/interest',
    auth(USER_ROLES.USER),
    UserController.insertInterest
);

router.get('/info',
    auth(USER_ROLES.USER),
    UserController.userInfo
);

// Route to update user location
router.put('/location',
    auth(USER_ROLES.USER),
    UserController.updateUserLocationController
);
router.get('/location',
    auth(USER_ROLES.USER),
    UserController.getUsersWithLocationController
);
router.get('/nearby-users',
    auth(USER_ROLES.USER),
    UserController.getNearbyUsersController
);
export const UserRoutes = router;