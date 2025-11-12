import express, { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { MessageController } from './message.controller';
import fileUploadHandler from '../../middlewares/fileUploaderHandler';
import validateRequest from '../../middlewares/validateRequest';
import { MessageZodSchema } from './message.validation';
import { getSingleFilePath } from '../../../shared/getFilePath';
const router = express.Router();

router.post('/',
  auth(USER_ROLES.USER),
  fileUploadHandler(),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const image = getSingleFilePath(req.files, "image");
      req.body = {
        sender: req.user.id,
        image,
        ...req.body
      }
      next();
    } catch (error) {
      res.status(500).json({ message: "Invalid Image upload" });
    }
  },
  validateRequest(MessageZodSchema),
  MessageController.sendMessage
);
router.get(
  '/:id',
  auth(USER_ROLES.USER),
  MessageController.getMessage
);

export const MessageRoutes = router;
