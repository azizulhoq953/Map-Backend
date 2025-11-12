import express, { Request, Response, NextFunction } from 'express';
import auth from "../../middlewares/auth";
import { USER_ROLES } from "../../../enums/user";
import { StoryController } from "./story.controller";
import fileUploadHandler from "../../middlewares/fileUploaderHandler";
import { getSingleFilePath } from '../../../shared/getFilePath';
const router = express.Router();

router.route('/')
    .post(
        auth(USER_ROLES.USER), 
        fileUploadHandler(),
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                const image = getSingleFilePath(req.files, "image");
                req.body = { 
                    user: req.user.id,
                    image,
                    ...req.body 
                }
                next();
            } catch (error) {
                res.status(500).json({ message: "Invalid Image upload" });
            }
        }, 
        StoryController.createStory
    )
    .get(
        auth(USER_ROLES.USER, USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN), 
        StoryController.getAllStory
    );

router.route('/:id')
    .delete(
        auth(USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN), 
        StoryController.deleteStory
    )
    .get(
        auth(USER_ROLES.USER), 
        StoryController.getStoryDetails
    )


export const StoryRoutes = router;