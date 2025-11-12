import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiErrors';
import QueryBuilder from '../../../shared/QueryBuilder';
import { IGroup } from './group.interface';
import { Group } from './group.model';
import mongoose from 'mongoose';

const createGroupInDB = async (payload: IGroup): Promise<IGroup> => {

    const isExistGroup: IGroup | null = await Group.findOne({
        name: payload.name,
        admin: payload.admin,
        participants: { $in: payload.participants },
    });

    if (isExistGroup) {
        return isExistGroup;
    }

    const group: IGroup = await Group.create(payload);
    if (!group) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create group")
    }
    return group;
}

const groupFriendsFromDB = async (user: any, query: Record<string, any>):
    Promise<{ groups: any[], pagination: any }> => {

    const result = new QueryBuilder(Group.find({ participants: { $in: [user.id] } }), query).paginate().search(['name']);
    const groups = await result.queryModel.populate({
        path: 'participants',
        select: '_id name profile occupation',
        match: {
            _id: { $ne: user.id }
        }
    }).lean()


    const pagination = await result.getPaginationInfo();

    return { groups, pagination };
};


const addMemberInDB = async (user: any, payload: {groupId: string, friendId: string}): Promise<IGroup> => {

    const { friendId, groupId } = payload;

    if(!mongoose.Types.ObjectId.isValid(friendId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Friend ID")
    }

    if(!mongoose.Types.ObjectId.isValid(groupId) ) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Group ID")
    }

    const isExistGroup = await Group.findOne({ 
        _id: groupId,
        participants: { $in: [user.id] } 
    });

    if(!isExistGroup){
        throw new ApiError(StatusCodes.BAD_REQUEST, "You are not authorized to add any friends on this group")
    }

    const update = await Group.findByIdAndUpdate(
        {_id: groupId},
        { $addToSet: { participants: friendId} },
        {new : true}
    )

    if(!update){
        throw new ApiError(StatusCodes.BAD_REQUEST, "You are not authorized to add any friends on this group")
    }

    return update;
};

const removeMemberInDB = async (user: any, payload: {groupId: string, friendId: string}): Promise<IGroup> => {

    const { friendId, groupId } = payload;

    if(!mongoose.Types.ObjectId.isValid(friendId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Friend ID")
    }

    if(!mongoose.Types.ObjectId.isValid(groupId) ) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Group ID")
    }

    const isExistGroup = await Group.findOne({ 
        _id: groupId,
        participants: { $in: [user.id] } 
    });

    if(!isExistGroup){
        throw new ApiError(StatusCodes.BAD_REQUEST, "You are not authorized to add any friends on this group")
    }

    const update = await Group.findOneAndUpdate(
        {_id: groupId, admin: user.id},
        { $pull: { participants: friendId} },
        {new : true}
    )

    if(!update){
        throw new ApiError(StatusCodes.BAD_REQUEST, "You are not authorized to add any friends on this group")
    }

    return update;
};

const deleteGroupFromDB = async (user: any, id:string): Promise<IGroup> => {

    const isExistGroup = await Group.findOne({ 
        _id: id,
        participants: { $in: [user.id] } 
    });

    if(!isExistGroup){
        throw new ApiError(StatusCodes.BAD_REQUEST, "You are not authorized to delete this group")
    }

    const deletedGroup: IGroup | null = await Group.findByIdAndDelete(id);
    if (!deletedGroup) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to create group")
    }
    return deletedGroup;
}

export const ChatService = { 
    createGroupInDB, 
    groupFriendsFromDB, 
    addMemberInDB,
    removeMemberInDB,
    deleteGroupFromDB 
};