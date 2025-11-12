import express, { NextFunction, Request, Response } from "express";
import auth from "../../middlewares/auth";
import { USER_ROLES } from "../../../enums/user";
import validateRequest from "../../middlewares/validateRequest";
import { getSingleFilePath } from "../../../shared/getFilePath";
import { CommentZodSchema } from "./comment.validation";
import { CommentController } from "./comment.controller";
import fileUploadHandler from "../../middlewares/fileUploaderHandler";
const router = express.Router();

router.post("/",
    auth(USER_ROLES.USER),
    fileUploadHandler(),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            
            const image = getSingleFilePath(req.files, "image");
            req.body = {
                image,
                user: req.user.id,
                ...req.body
            }

            console.log(req.body)
            next();

        } catch (error) {
            console.log(error)
            res.status(500).json({ message: "Failed to convert string to number" });
        }
    },
    validateRequest(CommentZodSchema),
    auth(USER_ROLES.USER), CommentController.insertComment
);


export const CommentRoutes = router;