import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { GoalController } from './goal.controller';
const router = express.Router();


router.route('/')
    .post(
        auth(USER_ROLES.USER), 
        GoalController.insertGoal
    )
    .get(
        auth(USER_ROLES.USER),
        GoalController.goalsList
    );

router.route('/:id')
    .delete(
        auth(USER_ROLES.USER), 
        GoalController.deleteGoal
    )

export const GoalRoutes = router;