import express from 'express';
import auth from '../../middlewares/auth';
import { USER_ROLES } from '../../../enums/user';
import { FriendController } from './friend.controller';
const router = express.Router();

router.post('/friend-request',
    auth(USER_ROLES.USER),
    FriendController.friendRequestSend
);

router.get('/friend-request',
    auth(USER_ROLES.USER),
    FriendController.friendRequest
);

router.post('/accept-request',
    auth(USER_ROLES.USER),
    FriendController.acceptRequest
);


router.post('/cancel-request',
    auth(USER_ROLES.USER),
    FriendController.cancelRequest
);

router.post('/remove-friend',
    auth(USER_ROLES.USER),
    FriendController.removeFriend
);

router.get('/friends',
    auth(USER_ROLES.USER),
    FriendController.friendList
);

router.get('/suggestion-friends',
    auth(USER_ROLES.USER),
    FriendController.suggestionFriends
);

router.get('/all-friends',
    auth(USER_ROLES.USER),
    FriendController.getAllFriends
);

router.get('/friend-profile/:id',
    auth(USER_ROLES.USER),
    FriendController.friendProfile
);

export const FriendRoutes = router;