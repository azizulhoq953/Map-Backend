import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";
import { ChatService } from "./group.service";

const createGroup = catchAsync(async (req: Request, res: Response) => {
    const chat = await ChatService.createGroupInDB(req.body);

    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Group Created Successfully',
        data: chat,
    });
})

const groups = catchAsync(async (req: Request, res: Response) => {
    const chats = await ChatService.groupFriendsFromDB(req.user, req.query);
  
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Group data Retrieve Successfully',
        data: chats
    });
});


const addMember = catchAsync(async (req: Request, res: Response) => {
    const chats = await ChatService.addMemberInDB(req.user, req.body);
  
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Add member on Group Successfully',
        data: chats
    });
});

const removeMember = catchAsync(async (req: Request, res: Response) => {
    const chats = await ChatService.removeMemberInDB(req.user, req.body);
  
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Remove member from Group Successfully',
        data: chats
    });
});

const deleteGroup = catchAsync(async (req: Request, res: Response) => {
    const chats = await ChatService.deleteGroupFromDB(req.user, req.params.id);
  
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: 'Remove member from Group Successfully',
        data: chats
    });
});

export const GroupController = { 
    createGroup, 
    groups,
    addMember,
    removeMember,
    deleteGroup
};