import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { FriendService } from "./friend.service";
import { IFriend } from "./friend.interface";

const friendRequestSend = catchAsync(async (req: Request, res: Response) => {

    const payload = {
        sender: req.user.id,
        receiver: req.body.friend
    } as IFriend
    const result = await FriendService.friendRequestSendInDB(payload);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Request Send Successfully",
        data: result,
    });
});

const friendRequest = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.friendRequestFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Request data Retrieved Successfully",
        data: result.data,
        pagination: result.pagination
    });
});


const acceptRequest = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.acceptRequestFromDB(req.user, req.body.friend);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Request Send Successfully",
        data: result,
    });
});

const removeFriend = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.removeFriendFromDB(req.user, req.body.friend);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Removed Successfully",
        data: result,
    });
});

const cancelRequest = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.cancelRequestFromDB(req.user, req.body.friend);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Request Canceled Successfully",
        data: result,
    });
});


const friendList = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.friendsListFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend List Retrieved Successfully",
        data: result.data,
        pagination: result.pagination
    });
});

const suggestionFriends = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.suggestionFriendsFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Suggestion Friends Retrieved Successfully",
        data: result.data,
        pagination: result.pagination
    });
});

const getAllFriends = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.getAllFriendsFromDB(req.user, req.query);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "All Friends Retrieved Successfully",
        data: result.friends,
        pagination: result.pagination
    });
});


const friendProfile = catchAsync(async (req: Request, res: Response) => {

    const result = await FriendService.friendProfileFromDB(req.params.id, req.user.id);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Friend Profile Retrieved Successfully",
        data: result
    });
});




export const FriendController = {
    friendRequestSend,
    friendRequest,
    acceptRequest,
    removeFriend,
    cancelRequest,
    friendList,
    suggestionFriends,
    getAllFriends,
    friendProfile
}