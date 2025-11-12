import express from "express";
import auth from "../../middlewares/auth";
import { USER_ROLES } from "../../../enums/user";
import validateRequest from "../../middlewares/validateRequest";
import { LikeController } from "./like.controller";
import { LikeZodSchema } from "./like.validation";
const router = express.Router();

router.post("/",
    auth(USER_ROLES.USER),
    validateRequest(LikeZodSchema),
    LikeController.toggleLike
);

export const LikeRoutes = router;