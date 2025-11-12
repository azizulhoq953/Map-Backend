import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import { IBookmark } from "./bookmark.interface";
import { Bookmark } from "./bookmark.model";
import { JwtPayload } from "jsonwebtoken";
import QueryBuilder from "../../../shared/QueryBuilder";
import mongoose from "mongoose";
import { Comment } from "../comment/comment.model";
import { Like } from "../like/like.model";
import { Friend } from "../friend/friend.model";

const toggleBookmark = async (payload: { user: JwtPayload, post: string }): Promise<string> => {

    if (!mongoose.Types.ObjectId.isValid(payload.post)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid Post ID");
    }

    // Check if the bookmark already exists
    const existingBookmark = await Bookmark.findOne({
        user: payload.user,
        post: payload.post
    });

    if (existingBookmark) {
        // If the bookmark exists, delete it
        await Bookmark.findByIdAndDelete(existingBookmark._id);
        return "Bookmark Remove successfully";
    } else {

        // If the bookmark doesn't exist, create it
        const result = await Bookmark.create(payload);
        if (!result) {
            throw new ApiError(StatusCodes.EXPECTATION_FAILED, "Failed to add bookmark");
        }
        return "Bookmark Added successfully";
    }
};


const getBookmark = async (user: JwtPayload, query: Record<string, any>): Promise<{ bookmarks: IBookmark[], pagination: any }> => {

    const result = new QueryBuilder(Bookmark.find({ user: user.id }), query).paginate();
    const bookmarks = await result.queryModel
        .populate(
            {
                path: "post",
                populate: {
                    path: "user",
                    select: "name profile occupation"
                },
                select: "user text image icon video type createdAt"
            }
        )
        .select("user text image icon video type createdAt -_id")
        .lean();

    const pagination = await result.getPaginationInfo();

    const bookmarksUpdated = await Promise.all(bookmarks.map(async (bookmark: IBookmark) => {

        const { post }: { post: any } = bookmark;
        const commentCount = await Comment.countDocuments({ post: post._id });
        const likeCount = await Like.countDocuments({ post: post._id });

        const friend = await Friend.findOne({
            $or: [
                { sender: post?.user?._id, receiver: user.id },
                { sender: user.id, receiver: post?.user?._id }
            ]
        }).lean() || { status: "not_friend" };

        return {
            ...post,
            commentCount,
            likeCount,
            friend: friend.status
        }
    }))

    return { bookmarks: bookmarksUpdated, pagination }

}

export const BookmarkService = { toggleBookmark, getBookmark }