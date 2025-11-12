import express from 'express';
import auth from '../../middlewares/auth';
import { USER_ROLES } from '../../../enums/user';
import { OnboardingController } from './controller';

const router = express.Router();

router
    .route('/')
    .post(
        auth(USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.USER),
        OnboardingController.crteateOnboarding,
        
    )
    .get(
        auth(
            USER_ROLES.SUPER_ADMIN,
            USER_ROLES.ADMIN,
            USER_ROLES.USER
        ),
        OnboardingController.getOnboarding
    );


export const OnboardingRoutes = router;