import express, { Request, Response, NextFunction } from 'express';
import auth from '../../middlewares/auth';
import { USER_ROLES } from '../../../enums/user';
import { PostController } from './post.controller';
import fileUploadHandler from '../../middlewares/fileUploaderHandler';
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
        PostController.insertComment
    )
    .get(
        auth(USER_ROLES.USER),
        PostController.getPost
    )

router.get('/:id',
        auth(USER_ROLES.USER),
        PostController.postDetails
    )
router.delete('/:id',auth(USER_ROLES.USER),PostController.deletePostController)

export const PostRoutes = router;