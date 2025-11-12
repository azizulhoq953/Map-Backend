import mongoose from "mongoose"
import { IFriend } from "./friend.interface"
import ApiError from "../../../errors/ApiErrors"
import { StatusCodes } from "http-status-codes"
import { Friend } from "./friend.model"
import { JwtPayload } from "jsonwebtoken"
import QueryBuilder from "../../../shared/QueryBuilder"
import { User } from "../user/user.model"
import { Remove } from "../remove/remove.model"
import { IUser } from "../user/user.interface"
import { Post } from "../post/post.model"
import { Story } from "../story/story.model"
import { Like } from "../like/like.model"
import { Comment } from "../comment/comment.model"
import { sendNotifications } from "../../../helpers/notificationsHelper"

const friendRequestSendInDB = async (payload: IFriend): Promise<IFriend> => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        if (!mongoose.Types.ObjectId.isValid(payload.sender)) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Sender Object ID");
        }

        const isExistFriend = await Friend.findOne({
            sender: payload.sender,
            receiver: payload.receiver
        });

        if (isExistFriend) {
            return isExistFriend;
        } else {
            const friend: IFriend & { _id: mongoose.Types.ObjectId } = (await Friend.create([payload], { session }))[0];
            const notificationPayload = {
                text: "You Have New Friend Request" as string,
                receiver: payload.receiver as mongoose.Types.ObjectId,
                referenceId: payload.sender as mongoose.Types.ObjectId,
                screen: "FRIEND" as const
            }
            await sendNotifications(notificationPayload, session);

            await session.commitTransaction();
            session.endSession();

            return friend;
        }

    } catch (error: any) {
        await session.abortTransaction();
        session.endSession();
        throw new ApiError(StatusCodes.BAD_REQUEST, error);
    }
}

const friendRequestFromDB = async (user: JwtPayload, query: Record<string, any>):
    Promise<{ data: { friends: IFriend[], totalFriend: number }, pagination: any }> => {

    const condition = { receiver: user?.id, status: 'Pending' }
    const result = new QueryBuilder(Friend.find(condition), query).paginate();
    const friends = await result.queryModel.populate("sender", "name profile occupation");
    const pagination = await result.getPaginationInfo();
    const totalFriend = await Friend.countDocuments(condition);

    return { data: { friends, totalFriend }, pagination }
}

const removeFriendFromDB = async (user: JwtPayload, id: string): Promise<IFriend> => {

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Remove User ID");
    }

    const removeUser = await Friend.findOneAndDelete({
        $or: [
            { sender: user?.id, receiver: id },
            { sender: id, receiver: user?.id }
        ],
        status: "Accepted"
    });

    if (!removeUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to Remove Friend")
    }

    return removeUser;
}


const cancelRequestFromDB = async (user: JwtPayload, id: string): Promise<IFriend> => {

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Remove User ID");
    }

    const removeUser = await Friend.findOneAndDelete({
        receiver: id,
        sender: user?.id,
        status: "Pending"
    });

    if (!removeUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to Remove Friend")
    }

    return removeUser;
}

const acceptRequestFromDB = async (user: JwtPayload, id: string): Promise<IFriend> => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid User ID");
        }

        const isExistFriend = await Friend.findOne(
            { receiver: user?.id, sender: id, status: "Pending" },
            null,
            { session } // Ensure it's checked inside the transaction
        );

        if (!isExistFriend) {
            await session.abortTransaction();
            session.endSession();
            throw new ApiError(StatusCodes.BAD_REQUEST, "No Pending Friend Request Found");
        }

        const friend = await Friend.findOneAndUpdate(
            { receiver: user?.id, sender: id, status: "Pending" },
            { $set: { status: "Accepted" } },
            { new: true, session }
        );

        if (!friend) {
            await session.abortTransaction();
            session.endSession();
            throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to accept friend request");
        }

        // Send notification
        const notificationPayload = {
            text: "Your friend request has been accepted",
            receiver: isExistFriend.sender as mongoose.Types.ObjectId,
            referenceId: isExistFriend._id as mongoose.Types.ObjectId,
            screen: "FRIEND" as const
        };

        await sendNotifications(notificationPayload, session);

        await session.commitTransaction();
        session.endSession();

        return friend;
        
    } catch (error: any) {
        await session.abortTransaction();
        session.endSession();
        throw new ApiError(StatusCodes.BAD_REQUEST, error.message || "Error accepting friend request");
    }
};


const friendsListFromDB = async (user: JwtPayload, query: Record<string, any>):
    Promise<{ data: { friends: IFriend[], totalFriend: number }, pagination: any }> => {

    const condition = {
        $or: [
            { sender: user?.id, status: 'Accepted' },
            { receiver: user?.id, status: 'Accepted' }
        ]
    }

    const paginationField = [
        {
            path: "sender",
            select: "name profile occupation",
            match: { _id: { $ne: user?.id } }
        },
        {
            path: "receiver",
            select: "name profile occupation",
            match: { _id: { $ne: user?.id } }
        }
    ]


    const result = new QueryBuilder(Friend.find(condition), query).paginate();
    const populatedFriends = await result.queryModel.populate(paginationField).lean();
    const pagination = await result.getPaginationInfo();
    const totalFriend = await Friend.countDocuments(condition);

    // Transform sender/receiver into a single "friend" field
    const friends = populatedFriends.map((friend: any) => {
        const isFriend = friend?.sender || friend?.receiver ? friend?.sender || friend?.receiver : {}
        return {
            ...isFriend
        }
    });

    return { data: { friends, totalFriend }, pagination }
}


const suggestionFriendsFromDB = async (user: JwtPayload, query: Record<string, any>):
    Promise<{ data: { friends: IFriend[], totalFriend: number }, pagination: any }> => {

    const notFriends = await Remove.find({ user: user?.id }).distinct("friend");
    const interestedIn: IUser | null = await User.findById(user?.id).select("interest").lean();


    const condition = {
        _id: { $ne: user?.id, $nin: notFriends },
        role: "USER",
        interest: { $in: Array.isArray(interestedIn?.interest) ? interestedIn?.interest : [] }
    };

    const result = new QueryBuilder(User.find(condition), query).paginate();
    const friends = await result.queryModel.select("name profile occupation");
    const pagination = await result.getPaginationInfo();

    const totalFriend = await User.countDocuments(condition);

    return { data: { friends, totalFriend }, pagination }
}


const getAllFriendsFromDB = async (user: JwtPayload, query: Record<string, any>): Promise<{ friends: IUser[], pagination: any }> => {

    const result = new QueryBuilder(User.find({ _id: { $ne: user.id }, role: "USER" }), query).paginate().search(['name']);
    const usersList = await result.queryModel.select("name profile occupation").lean();
    const pagination = await result.getPaginationInfo();

    const friends = await Promise.all(usersList.map(async (user: any) => {

        const friend = await Friend.findOne({
            $or: [
                { sender: user._id, receiver: user.id },
                { sender: user.id, receiver: user._id }
            ]
        }).lean() || { status: "not_friend" };

        return {
            ...user,
            friend: friend.status
        }
    }))

    return { friends, pagination }
}

const friendProfileFromDB = async (id: string, userId: string): Promise<{}> => {

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid User ID");
    }

    const [friend, userInfo, postCount, friendCount] = await Promise.all([
        User.findById(id).select("name profile occupation about email").lean(),
        Post.countDocuments({ user: id }),
        Story.countDocuments({ user: id }),
        Friend.countDocuments({ $or: [{ sender: id }, { receiver: id }] }),
        Story.find({ user: id }),
        Post.find({ user: id }).populate('user', "name profile").lean(),
    ]);

    // Fetch posts separately since it was removed from destructuring
    const posts = await Post.find({ user: id }).populate('user', "name profile").lean();

    if (!friend) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
      if (!userInfo) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
  }

  // Remove unwanted fields from friend
  delete friend.location;
  delete friend.ruckingAbility;
  delete friend.trainingDays;
  delete friend.equipmentAvailable;
  delete friend.fitnessPreferences;
  delete friend?.goals;
  delete friend?.about;
//   delete friend.occupation;


    const postsUpdate = await Promise.all(posts.map(async (post: any) => {
        const likeCount = await Like.countDocuments({ post: post._id });
        const userLiked = await Like.exists({ post: post._id, user: userId });
        const commentCount = await Comment.countDocuments({ post: post._id });

        return {
            ...post,
            likeCount,
            commentCount,
            isLiked: !!userLiked
        }
    }))


    return {
        ...friend,
        postCount,
        friendCount,
        posts: postsUpdate
    };
};

export const FriendService = {
    friendRequestSendInDB,
    friendRequestFromDB,
    removeFriendFromDB,
    cancelRequestFromDB,
    acceptRequestFromDB,
    friendsListFromDB,
    suggestionFriendsFromDB,
    getAllFriendsFromDB,
    friendProfileFromDB
}