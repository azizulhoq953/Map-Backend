import { USER_ROLES } from "../../../enums/user";
import { IUser } from "./user.interface";
import { JwtPayload, Secret } from 'jsonwebtoken';
import { User } from "./user.model";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../../errors/ApiErrors";
import generateOTP from "../../../util/generateOTP";
import { emailTemplate } from "../../../shared/emailTemplate";
import { emailHelper } from "../../../helpers/emailHelper";
import unlinkFile from "../../../shared/unlinkFile";
import { IChangePassword } from "../../../types/auth";
import config from "../../../config";
import bcrypt from 'bcrypt';
import { Post } from "../post/post.model";
import { Story } from "../story/story.model";
import { Friend } from "../friend/friend.model";
import { Like } from "../like/like.model";
import { Comment } from "../comment/comment.model";
import { Challenge } from "../activity/challange.model";
import { Activity } from "../activity/activity.model";
import { jwtHelper } from "../../../helpers/jwtHelper";
import QueryBuilder from "../../../shared/QueryBuilder";
import mongoose from "mongoose";

const createUserToDB = async (payload: Partial<IUser> & { confirmPassword: string }): Promise<{ accessToken: string; refreshToken: string; createUser: IUser }> => {

    payload.role = USER_ROLES.USER;

    if (payload.password !== payload.confirmPassword) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Password does not match');
    }

    const createUser = await User.create(payload);
    if (!createUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to create user');
    }

    // Send email
    const otp = generateOTP();
    const values = {
        name: createUser.name,
        otp: otp,
        email: createUser.email!
    };

    const createAccountTemplate = emailTemplate.createAccount(values);
    emailHelper.sendEmail(createAccountTemplate);

    // Save to DB
    const authentication = {
        oneTimeCode: otp,
        expireAt: new Date(Date.now() + 3 * 60000),
    };

    await User.findOneAndUpdate(
        { _id: createUser._id },
        { $set: { authentication } }
    );

    // Create JWT tokens
    const accessToken = jwtHelper.createToken(
        { id: createUser._id, role: createUser.role, email: createUser.email },
        config.jwt.jwt_secret as Secret,
        config.jwt.jwt_expire_in as string
    );

    const refreshToken = jwtHelper.createToken(
        { id: createUser._id, role: createUser.role, email: createUser.email },
        config.jwt.jwtRefreshSecret as Secret,
        config.jwt.jwtRefreshExpiresIn as string
    );

    // Return response with tokens and user
    return {
        accessToken,
        refreshToken,
        createUser: createUser as IUser
    };
};


// const getUserProfileFromDB = async (user: JwtPayload): Promise<Partial<IUser>> => {
//     const { id } = user;
//     const isExistUser: any = await User.isExistUserById(id);
//     if (!isExistUser) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
//     }
//     return isExistUser;
// };

const getUserProfileFromDB = async (user: JwtPayload): Promise<Partial<IUser>> => {
  const { id } = user;
  const isExistUser: any = await User.isExistUserById(id);

  if (!isExistUser) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
  }

  const userObj = isExistUser.toObject ? isExistUser.toObject() : isExistUser;

  delete userObj.location;
  delete userObj.ruckingAbility;
  delete userObj.trainingDays;
  delete userObj.equipmentAvailable;

  return userObj;
};
 
// const userInfoFromDB = async (user: JwtPayload): Promise<{}> => {

//     const [userInfo, friendCount, posts] = await Promise.all([
//         User.findById(user.id,).lean(),
//         Friend.countDocuments({ $or: [{ sender: user.id }, { receiver: user.id }] }),
//         Post.find({ user: user.id }).populate('user', "name profile").lean(),
//     ]);

//     if(!userInfo){
//         throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
//     }

//     const postsUpdate = await Promise.all(posts.map(async (post: any) => {
//         const likeCount = await Like.countDocuments({ post: post._id });
//         const commentCount = await Comment.countDocuments({ post: post._id });
//         return {
//             ...post,
//             likeCount,
//             commentCount
//         }
//     }))


//     return {
//         ...userInfo,
//         friendCount,
//         posts:postsUpdate
//     };

// };
const userInfoFromDB = async (user: JwtPayload): Promise<{}> => {
  const [userInfo, friendCount, posts] = await Promise.all([
    User.findById(user.id).lean(),
    Friend.countDocuments({ $or: [{ sender: user.id }, { receiver: user.id }] }),
    Post.find({ user: user.id }).populate("user", "name profile location").lean(),
  ]);
  
  if (!userInfo) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
  }

  // Remove unwanted fields from userInfo
  // delete userInfo.location;
  delete userInfo.ruckingAbility;
  delete userInfo.trainingDays;
  delete userInfo.equipmentAvailable;
  delete userInfo.fitnessPreferences;
  delete userInfo?.goals;
  delete userInfo?.about;

  const postsUpdate = await Promise.all(
    posts.map(async (post: any) => {
      const likeCount = await Like.countDocuments({ post: post._id });
      const commentCount = await Comment.countDocuments({ post: post._id });
      const userLiked = await Like.exists({ post: post._id, user: user.id });
      return {
        ...post,
        likeCount,
        commentCount,
        isLiked: !!userLiked, 
      };
    })
  );

  return {
    ...userInfo,
    friendCount,
    posts: postsUpdate,
    // isLiked: postsUpdate.some((post: any) => post.isLiked), 
  };
};


const updateProfileToDB = async (user: JwtPayload, payload: Partial<IUser>): Promise<Partial<IUser | null>> => {
    const { id } = user;
    const isExistUser = await User.isExistUserById(id);
    if (!isExistUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }

    //unlink file here
    if (payload.profile) {
        unlinkFile(isExistUser.profile);
    }

    const updateDoc = await User.findOneAndUpdate(
        { _id: id },
        payload,
        { new: true }
    );
    return updateDoc;
};

const deleteUserFromDB = async (user: JwtPayload, password: string) => {

    const isExistUser = await User.findById(user.id).select('+password');
    if (!isExistUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
    if (password && !(await User.isMatchPassword(password, isExistUser.password))) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Password is incorrect');
    }

    const updateUser = await User.findByIdAndDelete(user.id);
    if (!updateUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
    return;
};

const changePasswordToDB = async ( user: JwtPayload, payload: IChangePassword) => {

    const { currentPassword, newPassword, confirmPassword } = payload;
    const isExistUser = await User.findById(user.id).select('+password');
    if (!isExistUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
    if ( currentPassword && !(await User.isMatchPassword(currentPassword, isExistUser.password))) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Password is incorrect');
    }

    if (currentPassword === newPassword) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Please give different password from current password');
    }

    //new password and confirm password check
    if (newPassword !== confirmPassword) {
        throw new ApiError( StatusCodes.BAD_REQUEST, "Password and Confirm password doesn't matched");
    }
  
    //hash password
    const hashPassword = await bcrypt.hash( newPassword, Number(config.bcrypt_salt_rounds));
  
    const updateData = {
        password: hashPassword,
    };

    await User.findOneAndUpdate({ _id: user.id }, updateData, { new: true });
};

const insertInterestsInDB = async (user: JwtPayload, interests: string[]) => {
    console.log("Interests received:", interests); // Debug log

    const insert = await User.findByIdAndUpdate(
        user?.id,  // pass id directly
        { $set: { interest: interests } },
        { new: true }
    );

    if (!insert) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Failed to add Interest");
    }

    return insert;
};


export const updateUserLocation = async (
  userId: string,
  longitude: number,
  latitude: number,
  locationAccessGranted: boolean
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  user.location = {
    type: "Point",
    coordinates: [longitude, latitude],
  };
  user.locationAccessGranted = locationAccessGranted;

  await user.save();
  return user;
};


export const getUsersWithLocationAccess = async () => {
  const users = await User.find(
    { locationAccessGranted: true },
    "name location"
  );
  return users;
};

// const updateFitnessPreferences = async (userId: string, preferences: any) => {
//   const user = await User.findByIdAndUpdate(
//     userId,
//     { fitnessPreferences: preferences },
//     { new: true }
//   );
//   if (!user) {
//     throw new ApiError(StatusCodes.NOT_FOUND, 'User not found');
//   }
//   return user.fitnessPreferences;
// };

// Get challenge leaderboard (top 10 by steps in challenge period)

// Get user's active challenges
const getUserActiveChallenges = async (userId: string) => {
  const now = new Date();
  const activeChallenges = await Challenge.find({
    participants: userId,
    startDate: { $lte: now },
    endDate: { $gte: now },
    isActive: true,
  });
  return activeChallenges;
};


// export const getNearbyUsers = async (userId: string) => {
//   const currentlocation = await Activity.findById(userId).select('location weight');

//   if (!currentlocation || !currentlocation.location || !currentlocation.location.coordinates) {
//     throw new Error('User location not found');
//   }

//   const [longitude, latitude] = currentlocation.location.coordinates;

//   const nearbyUsers = await Activity.aggregate([
//     {
//       $geoNear: {
//         near: {
//           type: "Point",
//           coordinates: [longitude, latitude],
//         },
//         distanceField: "distance", 
//         spherical: true,
//         maxDistance: 5000, // 5km
//         query: { _id: { $ne: new mongoose.Types.ObjectId(userId) } }, 
//       },
//     },
//     {
//       $project: {
//         _id: 1,          
//         name: 1,        
//         profile: 1,      
//         distance: 1,     
//         "location.coordinates": 1,  // Only show coordinates
//         weight: 1            // Include weight
//       },
//     },
//   ]);

//   // Map the response to include only the required fields
//   const nearbyUsersWithCoordinatesAndWeight = nearbyUsers.map(Activity => ({
//     _id: Activity._id,
//     name: Activity.name,
//     userId: Activity.userId,
//     distance: Activity.distance,
//     coordinates: Activity.location ? Activity.location.coordinates : null,
//     weight: Activity.weight  // Add weight to the response
//   }));

//   return nearbyUsersWithCoordinatesAndWeight;
// };
export const getNearbyUsers = async (userId: string) => {
  // Get the latest activity of the user to extract their location
  const latestActivity = await Activity.findOne({ userId }).sort({ createdAt: -1 }).select('location');

  if (!latestActivity || !latestActivity.location || !latestActivity.location.coordinates) {
    throw new Error('User location not found');
  }

  const [longitude, latitude] = latestActivity.location.coordinates;

  const nearbyActivities = await Activity.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        distanceField: "distance",
        spherical: true,
        maxDistance: 5000, 
        query: {
          userId: { $ne: new mongoose.Types.ObjectId(userId) },
        },
      },
    },
    {
      $sort: { createdAt: -1 }
    },
    {
      $group: {
        _id: "$userId",
        activity: { $first: "$$ROOT" } // pick the most recent activity for each user
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user"
      }
    },
    {
      $unwind: "$user"
    },
    {
      $project: {
        _id: 0,
        userId: "$_id",
        name: "$user.name",
        profile: "$user.profile", // assuming this is image URL
        distance: "$activity.distance",
        coordinates: "$activity.location.coordinates",
        weight: "$user.weight" // if applicable, remove if you don't have
      }
    }
  ]);

  return nearbyActivities;
};


export const UserService = {
    createUserToDB,
    getUserProfileFromDB,
    updateProfileToDB,
    deleteUserFromDB,
    changePasswordToDB,
    insertInterestsInDB,
    userInfoFromDB,
    updateUserLocation,
    getUsersWithLocationAccess,
    getNearbyUsers,
    getUserActiveChallenges,
  
    
};

