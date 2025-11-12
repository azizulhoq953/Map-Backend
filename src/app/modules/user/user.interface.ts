import mongoose, { Model, Types } from 'mongoose';
import { USER_ROLES } from '../../../enums/user';
import { User } from './user.model';
// import { Challenge } from '../activity/completedActivity.model.ts';
import ApiError from '../../../errors/ApiErrors';
import { StatusCodes } from 'http-status-codes';
import { Activity } from '../activity/activity.model';

interface IAuthenticationProps {
    isResetPassword: boolean;
    oneTimeCode: number;
    expireAt: Date;
}

interface ILocationProps {
    type: string;
    coordinates: number[]; // [longitude, latitude]
}

interface IActivityStats {
    totalSteps: number;
    totalDistance: number; // in kilometers
    totalCalories: number;
    totalDuration: number; // in minutes
    totalActivities: number;
    lastActivityDate?: Date;
}

interface IWeeklyStats {
    week: number;
    year: number;
    steps: number;
    distance: number;
    calories: number;
    duration: number;
    activitiesCount: number;
}

interface IMonthlyStats {
    month: number;
    year: number;
    steps: number;
    distance: number;
    calories: number;
    duration: number;
    activitiesCount: number;
}

interface IFitnessPreferences {
    dailyStepGoal: number;
    weeklyDistanceGoal: number;
    preferredActivityTypes: string[];
    weatherSensitivity: 'low' | 'medium' | 'high'; // affects calorie calculation
    unitPreference: 'metric' | 'imperial';
}

export type IUser = {
    profile: string;
    about?: string;
    name: string;
    email: string;
    password: string;
    contact?: string;
    country?: string;
    occupation: string;
    organization?: string;
    education?: string;
    relationship?: string;
    private: boolean;
    // accessToken?: string; 
    // refreshToken ?: string;
    createUser?: boolean; 
    
    // Fitness/Rucking specific fields
    ruckingAbility?: string[]; 
    goals?: string[];
    trainingDays?: string[]; 
    equipmentAvailable?: string[];
    
    // Physical attributes
    weight?: number; // in kg
    height?: number; // in cm
    age?: number;
    
    // User preferences
    role: USER_ROLES;
    verified: boolean;
    authentication?: IAuthenticationProps;
    
    // Location and tracking
    location?: ILocationProps;
    locationAccessGranted?: boolean;
    
    // Fitness tracking data
    activityStats?: IActivityStats;
    weeklyStats?: IWeeklyStats[];
    monthlyStats?: IMonthlyStats[];
    fitnessPreferences?: IFitnessPreferences;
    
    // Challenge participation
    activeChallenges?: string[]; // Array of challenge IDs
    completedChallenges?: string[]; // Array of completed challenge IDs
    
    // Privacy and notifications
    shareStatsPublicly?: boolean;
    notificationSettings?: {
        dailyReminders: boolean;
        challengeUpdates: boolean;
        achievementAlerts: boolean;
        weeklyReports: boolean;
    };
}

export type UserModal = {
    isExistUserById(id: string): any;
    isExistUserByEmail(email: string): any;
    isMatchPassword(password: string, hashPassword: string): boolean;
    
    // Additional methods for fitness tracking
    updateActivityStats(id: string, newActivity: {
        steps: number;
        distance: number;
        calories: number;
        duration: number;
    }): Promise<IUser>;
    
    getUserFitnessStats(id: string, period: 'daily' | 'weekly' | 'monthly' | 'yearly'): Promise<any>;
    getUsersByLocation(coordinates: number[], radiusInKm: number): Promise<IUser[]>;
    updateUserLocation(id: string, coordinates: number[]): Promise<IUser>;
    
} & Model<IUser>;


// // this call direct to activity controller
// export async function createChallenge(challengeData: any) {
//   const challenge = new Challenge(challengeData);
//   await challenge.save();
//   return challenge;
// }

// // Join a challenge by adding a user to participants if not already joined
// export async function joinChallenge(challengeId: string, userId: any) {
//   const challenge = await Challenge.findById(challengeId);
//   if (!challenge) {
//     throw new ApiError(StatusCodes.NOT_FOUND, 'Challenge not found');
//   }

//   const userObjectId = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;

//   // Check if user already joined
//   if (!challenge.participants.some(p => (p as unknown as Types.ObjectId).equals(userObjectId))) {
//     challenge.participants.push(userObjectId);
//     await challenge.save();
//   }

//   return challenge;
// }

// // Get all active challenges a user is participating in
// export async function getUserActiveChallenges(userId: any) {
//   const now = new Date();
//   const userObjectId = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;

//   const activeChallenges = await Challenge.find({
//     participants: userObjectId,
//     startDate: { $lte: now },
//     endDate: { $gte: now },
//     isActive: true,
//   });

//   return activeChallenges;
// }

// // Get leaderboard for a challenge sorted by total steps descending (top 10)
// export async function getChallengeLeaderboard(challengeId: string) {
//   const challenge = await Challenge.findById(challengeId).populate('participants');
//   if (!challenge) {
//     throw new ApiError(StatusCodes.NOT_FOUND, 'Challenge not found');
//   }

//   // Aggregate total steps per participant during challenge period
//   const leaderboard = await Activity.aggregate([
//     {
//       $match: {
//         userId: { $in: challenge.participants },
//         date: { $gte: challenge.startDate, $lte: challenge.endDate },
//       },
//     },
//     {
//       $group: {
//         _id: '$userId',
//         totalSteps: { $sum: '$steps' },
//         totalDistance: { $sum: '$distance' },
//         totalCalories: { $sum: '$calories' },
//       },
//     },
//     { $sort: { totalSteps: -1 } },
//     { $limit: 10 },
//   ]);

//   // Populate user info for leaderboard results
//   const results = await Promise.all(
//     leaderboard.map(async (entry: { _id: any; totalSteps: any; totalDistance: any; totalCalories: any; }) => {
//       const user = await User.findById(entry._id).select('name profile');
//       return {
//         userId: entry._id,
//         name: user?.name,
//         profile: user?.profile,
//         totalSteps: entry.totalSteps,
//         totalDistance: entry.totalDistance,
//         totalCalories: entry.totalCalories,
//       };
//     })
//   );

//   return results;
// }