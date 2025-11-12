import express, { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import fileUploadHandler from '../../middlewares/fileUploaderHandler';
import { getSingleFilePath } from '../../../shared/getFilePath';
import { AuthValidation } from '../auth/auth.validation';
import { reportPostController } from './report.controller';
import { error } from 'winston';
const router = express.Router();

router.post("/",auth(USER_ROLES.USER) ,reportPostController);

export const ReportRoutes = router;