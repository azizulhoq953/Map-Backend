import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {  UserService,getNearbyUsers } from './user.service';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { date } from 'zod';

// register user
// const createUser = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
//     const { ...userData } = req.body;
    
//     await UserService.createUserToDB(userData);

//     sendResponse(res, {
//         success: true,
//         statusCode: StatusCodes.OK,
//         message: 'Your account has been successfully created. Verify Your Email By OTP. Check your email',
        

//     })
// });

const createUser = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const { ...userData } = req.body;
    
    const result = await UserService.createUserToDB(userData);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Your account has been successfully created. Verify your email by OTP. Check your email.',
   
    });
});


// retrieved user profile
const getUserProfile = catchAsync(async (req: Request, res: Response) => {
    const user = req.user;
    const result = await UserService.userInfoFromDB(user);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Profile data retrieved successfully',
        data: result
    });
});

//update profile
const updateProfile = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const result = await UserService.updateProfileToDB(req.user, req.body);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Profile updated successfully',
        data: result
    });
});

// delete user
const deleteUser = catchAsync(async (req: Request, res: Response) => {
    const result = await UserService.deleteUserFromDB(req.user, req.body.password);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Account Deleted successfully',
        data: result
    });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
    const user = req.user;
    const { ...passwordData } = req.body;
    await UserService.changePasswordToDB(user, passwordData);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Password changed successfully',
    });
});

// const insertInterest = catchAsync(async (req: Request, res: Response) => {
//     const result = await UserService.insertInterestsInDB(req.user, req.body.interests);

//     sendResponse(res, {
//         success: true,
//         statusCode: StatusCodes.OK,
//         message: 'Interests added successfully',
//         data: result
//     });
// });

const insertInterest = catchAsync(async (req: Request, res: Response) => {
    console.log("Body interests:", req.body.interests);
    const result = await UserService.insertInterestsInDB(req.user, req.body.interests);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'Interests added successfully',
        data: result
    });
});



const userInfo = catchAsync(async (req: Request, res: Response) => {
    const result = await UserService.userInfoFromDB(req.user);

    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: 'User info retrieved successfully',
        data: result
    });
});

// Exporting the UserController object with all the methods
  const updateUserLocationController: any = async (
  req: Request,
  res: Response
) => {
  try {

    const userId = req.user?.id; 

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User ID missing" });
    }

    const { longitude, latitude, locationAccessGranted } = req.body;

    const updatedUser = await UserService.updateUserLocation(
      userId,
      longitude,
      latitude,
      locationAccessGranted
    );

    res.json({ message: "Location updated successfully", user: updatedUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

 const getUsersWithLocationController = async (
  req: Request,
  res: Response
) => {
  try {
    const users = await UserService.getUsersWithLocationAccess();
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

const getNearbyUsersController = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.id;

  const nearbyUsers = await getNearbyUsers(userId);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Nearby users within 5km retrieved successfully',
    data: nearbyUsers,
  });
});


export const UserController = { 
    createUser,
    getUserProfile, 
    updateProfile,
    deleteUser,
    changePassword,
    insertInterest,
    userInfo,
    updateUserLocationController,
    getUsersWithLocationController,
    getNearbyUsersController
};