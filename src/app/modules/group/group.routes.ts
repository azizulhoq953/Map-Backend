import express, { NextFunction, Request, Response } from 'express';
import auth from '../../middlewares/auth';
import { USER_ROLES } from '../../../enums/user';
import { GroupController } from './group.controller';
const router = express.Router();

router.route("/")
  .post(
    auth(USER_ROLES.USER),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { participants, name } = req.body;

        if (req.user.id) {
          participants.push(req.user.id)
        }

        req.body = {
          admin: req.user.id,
          name,
          participants
        }
        next();
        
      } catch (error) {
        res.status(500).json({ message: "Failed to convert as participants" });
      }
    },
    GroupController.createGroup
  )
  .get(
    auth(USER_ROLES.USER),
    GroupController.groups
  );

router.post("/add-member",
    auth(USER_ROLES.USER),
    GroupController.addMember
  )

router.post("/remove-member",
    auth(USER_ROLES.USER),
    GroupController.removeMember
  )


router.route("/:id")
  .delete(
    auth(USER_ROLES.USER),
    GroupController.createGroup
  )


export const GroupRoutes = router;