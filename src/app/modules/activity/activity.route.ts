
import express from 'express';
import { createActivity, getActivities, getActivity, getLastCreatedActivityToday, getTodayActivitySummaryController, getUserActivities, getUserLifetimeActivitySummaryController, getWeeklyStatsController, updateActivity } from './activity.controller';
import { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Activity } from './activity.model';
import { getChallengeProgressController, createChallengeController, getLastCreatedChallengeTodayController, getChallengesByWeekdayController, getTotalCompletionForDayController } from './challenge.controller';
// import { createCompletedActivity, deleteCompletedActivity, getAllCompletedActivities, updateCompletedActivity } from './challenge.controller';

const router = express.Router();

router.post('/create', auth(USER_ROLES.USER), createActivity);
router.get('/get-activity/:id', auth(USER_ROLES.USER), getActivity);
router.get('/get-user-activities', auth(USER_ROLES.USER), getUserActivities);
router.get("/get-all", auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getActivities(req, res);
	} catch (error) {
		next(error);
	}
});
router.get("/latest", auth(USER_ROLES.USER),getLastCreatedActivityToday);
// //challenge routes
router.post('/challenges', auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await createChallengeController(req, res);
	} catch (error) {
		next(error);
	}
});
router.get('/challenges',auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getChallengesByWeekdayController(req, res);
	} catch (error) {
		next(error);
	}
});
router.get('/challenges/latest', auth(USER_ROLES.USER),async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getLastCreatedChallengeTodayController(req, res);
	} catch (error) {
		next(error);
	}
});
router.get('/challenges/dayFilter', auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getChallengesByWeekdayController(req, res);
	} catch (error) {
		next(error);
	}
});
// router.post('/completed', auth(USER_ROLES.USER), createCompletedActivity);
router.get('/progress/:challengeId', auth(USER_ROLES.USER), getChallengeProgressController);
router.get('/total-day-parcentage', auth(USER_ROLES.USER), getTotalCompletionForDayController)


//get weekly stat
router.get('/weekly-stat', auth(USER_ROLES.USER),getWeeklyStatsController)

router.get('/lifetime-stat', auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getUserLifetimeActivitySummaryController(req, res);
	} catch (error) {
		next(error);
	}
})

//today total
router.get('/today-total', auth(USER_ROLES.USER), async (req: Request, res: Response, next: NextFunction) => {
	try {
		await getTodayActivitySummaryController(req, res);
	} catch (error) {
		next(error);
	}
})


export const activityRoutes = router;