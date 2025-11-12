import { StatusCodes } from "http-status-codes";
import { IPost } from "./post.interface";
import { Post } from "./post.model";
import ApiError from "../../../errors/ApiErrors";
import { JwtPayload } from "jsonwebtoken";
import QueryBuilder from "../../../shared/QueryBuilder";
import { Like } from "../like/like.model";
import { Comment } from "../comment/comment.model";
import { Friend } from "../friend/friend.model";
import mongoose from "mongoose";
import { User } from "../user/user.model";
import { Notification } from "../notification/notification.model";

const insertPostInDB = async (payload: IPost): Promise<IPost> => {

    if(!payload.type){
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Type is required');
    }

    const post = await Post.create(payload);
    if (!post) throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to created Post');
    return post;
}
// const insertPostInDB = async (payload: IPost): Promise<IPost> => {
//     if(!payload.type){
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'Type is required');
//     }
    
//     // Create the post
//     const post = await Post.create(payload);
//     if (!post) throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to created Post');
    
//     // Get all users to send notifications
//     const allUsers = await User.find({}, '_id'); // Only get user IDs
    
//     // Prepare notification data for all users
//     const notificationData = allUsers.map(user => ({
//         text: 'A new post has been created!', // Customize this message
//         receiver: user._id,
//         referenceId: post._id,
//         screen: 'POST_DETAILS', // Or whatever screen you want to navigate to
//         read: false
//     }));
    
//     // Create all notifications at once
//     try {
//         await Notification.insertMany(notificationData);
//     } catch (error) {
//         console.error('Failed to create notifications:', error);
//         // You might want to handle this error differently
//         // For now, we'll continue since the post was created successfully
//     }
    
//     return post;
// }

const getPostFromDB = async (user: JwtPayload, query: Record<string, any>): Promise<{ posts: IPost[], pagination: any }> => {
    const friendIds = await Friend.find({
        $or: [{ sender: user.id }, { receiver: user.id }]
    }).distinct("receiver sender");

    const result = new QueryBuilder(Post.find({ user: { $ne: user.id } }), query).paginate();

    const postsCollections = await result.queryModel
        .populate("user", "name profile occupation")
        .select("user text image icon video type createdAt")
        .lean();

    const pagination = await result.getPaginationInfo();

    const posts = await Promise.all(postsCollections.map(async (post: IPost) => {
        const commentCount = await Comment.countDocuments({ post: post._id });
        const likeCount = await Like.countDocuments({ post: post._id });

        // Check if the current user has liked this post
        const userLiked = await Like.exists({ post: post._id, user: user.id });

        const friend = await Friend.findOne({
            $or: [
                { sender: post.user, receiver: user.id },
                { sender: user.id, receiver: post.user }
            ]
        }).lean() || { status: "not_friend" };

        return {
            ...post,
            commentCount,
            likeCount,
            isLiked: !!userLiked, // true if user has liked, false otherwise
            friend: friend.status,
            friendIds: friendIds.includes(post.user as any) ? "friend" : "not_friend"
        };
    }));

    return { posts, pagination };
}


const postDetailsFromDB = async (user: JwtPayload, id: string, query: Record<string, any>): Promise<{}> => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Post ID");
    }

    const post: IPost | null = await Post.findById(id)
        .populate("user", "name profile occupation")
        .select("user text image icon video type createdAt")
        .lean();

    if (!post) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to find Post");
    }

    const commentCount = await Comment.countDocuments({ post: post._id });
    const likeCount = await Like.countDocuments({ post: post._id });
    const userLiked = await Like.exists({ post: post._id, user: user.id });

    const postUserId = (post.user as any)?._id || post.user;

    const friend = await Friend.findOne({
        $or: [
            { sender: postUserId, receiver: user.id },
            { sender: user.id, receiver: postUserId }
        ]
    }).lean() || { status: "not_friend" };

    const result = new QueryBuilder(Comment.find({ post: post._id }), query).paginate();
    const comments = await result.queryModel
        .populate("user", "name profile occupation")
        .select("user text image icon video type createdAt");

    const pagination = await result.getPaginationInfo();

    return {
        ...post,
        friend: friend.status,
        commentCount,
        likeCount,
        comments,
        IsLike: !!userLiked,
        pagination
    };
}

//delete post
 export const deletePostById = async (postId: string, userId?: string): Promise<void> => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Post not found");
  }

  // Optional: check if the user deleting is the owner
  if (userId && post.user.toString() !== userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You are not allowed to delete this post");
  }

  await Post.findByIdAndDelete(postId);
};

export const PostService = { insertPostInDB, getPostFromDB, postDetailsFromDB,deletePostById }