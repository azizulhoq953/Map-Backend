import { Activity } from './activity.model';
import { Challenge } from './challange.model'; 

// Service to create a new challenge
export const createChallengeService = async (challengeData: any) => {
  try {
    const challenge = new Challenge(challengeData);
    await challenge.save();
    return challenge;
  } catch (error) {
    throw new Error('Error while creating challenge: ' + error);
  }
};

// Service to get the progress of a challenge
export const getChallengeProgressService = async (challengeId: string) => {
  try {
    // Find the challenge
    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    // Query activities based on the challengeId field
    const activities = await Activity.find({ challengeId });  // Corrected field name

    // Calculate total values
    const totalDuration = activities.reduce((sum, activity) => sum + activity.duration, 0);
    const totalDistance = activities.reduce((sum, activity) => sum + (activity.distance ?? 0), 0);
    const totalCalories = activities.reduce((sum, activity) => sum + activity.calories, 0);

    // Calculate progress
    const progressPercentage = calculateCompletionPercentage(totalDuration, totalDistance, totalCalories, challenge);

    return {
      challengeId,
      progressPercentage,
      totalDuration,
      totalDistance,
      totalCalories
    };
  } catch (error) {
    throw new Error('Error while fetching challenge progress: ' + error);
  }
};


// Helper function to calculate completion percentage
const calculateCompletionPercentage = (totalDuration: number, totalDistance: number, totalCalories: number, challenge: any) => {
  const durationProgress = (totalDuration / challenge.targetDuration) * 100;
  const distanceProgress = (totalDistance / challenge.targetDistance) * 100;
  const caloriesProgress = (totalCalories / challenge.targetCalories) * 100;

  // Average the progress across all metrics
  const totalProgress = (durationProgress + distanceProgress + caloriesProgress) / 3;

  return Math.min(totalProgress, 100); // Cap the progress at 100%
};

import moment from 'moment';  

// Service to get the last created challenge for today
// export const getLastCreatedChallengeTodayFromDB = async () => {
//   try {
//     // Get the start and end of today
//     const today = moment().startOf('day');  // Start of today (midnight)
//     const endOfDay = moment().endOf('day');  // End of today (just before midnight)

//     console.log("Querying challenges for today from ", today.format(), " to ", endOfDay.format());  // Log the range

//     // Find the last challenge created today
//     const challenge = await Challenge.findOne({
//       createdAt: {
//         $gte: today.toDate(),
//         $lte: endOfDay.toDate()
//       }
//     }).sort({ createdAt: -1 });  // Sort in descending order to get the most recent challenge

//     if (!challenge) {
//       console.log("No challenge found today.");
//       return {
//         _id: null,
//         name: '',
//         targetDuration: 0,
//         targetDistance: 0,
//         targetCalories: 0,
//         targetWeather: '',
//         createdAt: null,
//         updatedAt: null,
//       };
//     }

//     console.log("Challenge found: ", challenge);  // Log the found challenge
//     return challenge;

//   } catch (error) {
//     console.error("Error while fetching the last created challenge: ", error);  // Log error
//     if (error instanceof Error) {
//       throw new Error('Error while fetching the last created challenge for today: ' + error.message);
//     } else {
//       throw new Error('Error while fetching the last created challenge for today: ' + String(error));
//     }
//   }
// };
export const getLastCreatedChallengeTodayFromDB = async (userId: string) => {
  try {
    const today = moment().startOf('day');  // Start of today (midnight)
    const endOfDay = moment().endOf('day');  // End of today (just before midnight)

    // Fetch the most recent challenge created today for the user
    const challenge = await Challenge.findOne({
      userId: userId,
      createdAt: {
        $gte: today.toDate(),
        $lte: endOfDay.toDate()
      }
    }).sort({ createdAt: -1 });  // Sort by createdAt in descending order

    if (!challenge) {
      return null;  // If no challenge was found today
    }

    return challenge;  // Return the most recent challenge created today
  } catch (error) {
    throw new Error('Error while fetching the last created challenge for today: ' + error);
  }
};


// Alternative function to get all challenges for debugging
export const getAllChallengesForUserFromDB = async (userId: string) => {
  try {
    console.log("Getting all challenges for user: ", userId);
    
    const challenges = await Challenge.find({ userId: userId })
      .sort({ createdAt: -1 })
      .limit(10); // Get last 10 challenges
    
    console.log("All challenges found: ", challenges);
    return challenges;
  } catch (error) {
    console.error("Error fetching all challenges: ", error);
    throw error;
  }
};

export const getChallengesByWeekdayFromDB = async (daysArray: string[], userId: string) => {
  try {
    console.log("Querying challenges for days: ", daysArray);
    console.log("Querying challenges for user ID: ", userId);
    
    // Convert day names to numbers for MongoDB's $dayOfWeek
    // MongoDB: Sunday=1, Monday=2, Tuesday=3, Wednesday=4, Thursday=5, Friday=6, Saturday=7
    const dayNameToNumber: { [key: string]: number } = {
      'Sunday': 1,
      'Monday': 2,
      'Tuesday': 3,
      'Wednesday': 4,
      'Thursday': 5,
      'Friday': 6,
      'Saturday': 7
    };
    
    const dayNumbers = daysArray.map(day => dayNameToNumber[day]).filter(num => num !== undefined);
    
    console.log("Day numbers for MongoDB query: ", dayNumbers);
    
    // Find challenges created on the specified weekdays for the specific user
    const challenges = await Challenge.find({
      userId: userId,  // Filter by user ID
      $expr: {
        $in: [{ $dayOfWeek: "$createdAt" }, dayNumbers]  // Match day of week when challenge was created
      }
    }).sort({ createdAt: -1 });  // Sort by most recent first
    
    console.log("Challenges found for user ", userId, " created on days ", daysArray, ": ", challenges);
    return challenges;
    
  } catch (error) {
    console.error("Error while fetching challenges by weekday: ", error);
    if (error instanceof Error) {
      throw new Error('Error while fetching challenges by weekday: ' + error.message);
    } else {
      throw new Error('Error while fetching challenges by weekday: ' + String(error));
    }
  }
};

// Alternative approach: Get challenges created on specific dates
export const getChallengesByWeekdayAlternative = async (daysArray: string[], userId: string) => {
  try {
    console.log("Querying challenges for days: ", daysArray);
    console.log("Querying challenges for user ID: ", userId);
    
    // Get all challenges for the user first, then filter by JavaScript
    const allChallenges = await Challenge.find({ userId: userId }).sort({ createdAt: -1 });
    
    // Filter challenges created on the specified weekdays
    const filteredChallenges = allChallenges.filter(challenge => {
      const challengeDay = moment(challenge.createdAt).format('dddd'); // Get day name (e.g., 'Saturday')
      return daysArray.includes(challengeDay);
    });
    
    console.log("All challenges for user: ", allChallenges.length);
    console.log("Filtered challenges for specified days: ", filteredChallenges.length);
    console.log("Challenges found: ", filteredChallenges);
    
    return filteredChallenges;
    
  } catch (error) {
    console.error("Error while fetching challenges by weekday: ", error);
    throw error;
  }
};

// Get challenges for today specifically
export const getTodaysChallengesFromDB = async (userId: string) => {
  try {
    const today = moment().startOf('day');
    const endOfDay = moment().endOf('day');
    
    console.log("Getting today's challenges for user: ", userId);
    console.log("Date range: ", today.format(), " to ", endOfDay.format());
    
    const challenges = await Challenge.find({
      userId: userId,
      createdAt: {
        $gte: today.toDate(),
        $lte: endOfDay.toDate()
      }
    }).sort({ createdAt: -1 });
    
    console.log("Today's challenges found: ", challenges);
    return challenges;
    
  } catch (error) {
    console.error("Error while fetching today's challenges: ", error);
    throw error;
  }
};

// export const getChallengesByWeekdayFromDB = async (days: string[]) => {
//   try {
//     // Get the start of the current week (Sunday, Monday, etc.)
//     const startOfWeek = moment().startOf('week'); // Start of this week
//     const endOfWeek = moment().endOf('week'); // End of this week (Sunday)

//     // Create a mapping from day name to day number (0=Sunday, 1=Monday, ..., 6=Saturday)
//     const dayMapping: { [key: string]: number } = {
//       "Sunday": 0,
//       "Monday": 1,
//       "Tuesday": 2,
//       "Wednesday": 3,
//       "Thursday": 4,
//       "Friday": 5,
//       "Saturday": 6
//     };

//     // Convert days array to numbers (e.g., ['Saturday', 'Sunday'] => [6, 0])
//     const daysArray: (number | undefined)[] = days.map(day => dayMapping[day]);
    
//     if (daysArray.some(day => day === undefined)) {
//       throw new Error('Invalid day of the week provided');
//     }

//     // Find challenges created during the current week
//     const challenges = await Challenge.find({
//       createdAt: {
//         $gte: startOfWeek.toDate(),
//         $lte: endOfWeek.toDate()
//       }
//     });

//     // Filter challenges by the specified day of the week
//     const filteredChallenges = challenges.filter((challenge) => {
//       const createdDayOfWeek = moment(challenge.get('createdAt')).day();  // Get the day of the week (0=Sunday, 1=Monday, ..., 6=Saturday)
//       return daysArray.includes(createdDayOfWeek);  // Only keep challenges that match one of the specified days
//     });

//     console.log(`Challenges found for days: ${days.join(', ')}: `, filteredChallenges);  // Log the found challenges

//     return filteredChallenges;  // Return the filtered challenges
//   } catch (error) {
//     console.error("Error while fetching challenges by weekday: ", error);  // Log error
//     throw new Error('Error while fetching challenges by weekday: ' + error);
//   }
// };
// export const getChallengesByWeekdayFromDB = async (daysArray: string[], userId: string) => {
//   try {
//     console.log("Querying challenges for days: ", daysArray);
//     console.log("Querying challenges for user ID: ", userId);
    
//     // Find challenges that match the specified weekdays and belong to the specific user
//     const challenges = await Challenge.find({
//       userId: userId,  // Filter by user ID
//       weekdays: { $in: daysArray }  // Assuming weekdays is an array field containing day names
//     }).sort({ createdAt: -1 });  // Sort by most recent first
    
//     console.log("Challenges found for user ", userId, " on days ", daysArray, ": ", challenges);
//     return challenges;
    
//   } catch (error) {
//     console.error("Error while fetching challenges by weekday: ", error);
//     if (error instanceof Error) {
//       throw new Error('Error while fetching challenges by weekday: ' + error.message);
//     } else {
//       throw new Error('Error while fetching challenges by weekday: ' + String(error));
//     }
//   }
// };

// Alternative version if your schema stores weekdays differently
export const getChallengesByWeekdayFromDBAlternative = async (daysArray: string[], userId: string) => {
  try {
    console.log("Querying challenges for days: ", daysArray);
    console.log("Querying challenges for user ID: ", userId);
    
    // If you store individual day fields or different structure
    const challenges = await Challenge.find({
      userId: userId,  // Filter by user ID
      $or: daysArray.map(day => ({ [day.toLowerCase()]: true }))  // If days are stored as boolean fields
    }).sort({ createdAt: -1 });
    
    console.log("Challenges found: ", challenges);
    return challenges;
    
  } catch (error) {
    console.error("Error while fetching challenges by weekday: ", error);
    throw error;
  }
};

// If you need to filter by date range as well
export const getChallengesByWeekdayAndDateRangeFromDB = async (daysArray: string[], userId: string, startDate?: Date, endDate?: Date) => {
  try {
    console.log("Querying challenges for days: ", daysArray);
    console.log("Querying challenges for user ID: ", userId);
    
    const query: any = {
      userId: userId,
      weekdays: { $in: daysArray }
    };
    
    // Add date range if provided
    if (startDate && endDate) {
      query.createdAt = {
        $gte: startDate,
        $lte: endDate
      };
    }
    
    const challenges = await Challenge.find(query).sort({ createdAt: -1 });
    
    console.log("Challenges found: ", challenges);
    return challenges;
    
  } catch (error) {
    console.error("Error while fetching challenges by weekday and date range: ", error);
    throw error;
  }
};

// export const getChallengesByWeekdayFromDB = async (days: string[]) => {
//   try {
//     // Get the start of the current week (Sunday, Monday, etc.)
//     const startOfWeek = moment().startOf('week');  // Start of this week
//     const endOfWeek = moment().endOf('week'); // End of this week (Sunday)

//     // Create a mapping from day name to day number (0=Sunday, 1=Monday, ..., 6=Saturday)
//     const dayMapping: { [key: string]: number } = {
//       "Sunday": 0,
//       "Monday": 1,
//       "Tuesday": 2,
//       "Wednesday": 3,
//       "Thursday": 4,
//       "Friday": 5,
//       "Saturday": 6
//     };

//     // Convert days array to numbers (e.g., ['Saturday', 'Sunday'] => [6, 0])
//     const daysArray: (number | undefined)[] = days.map(day => dayMapping[day]);

//     if (daysArray.some(day => day === undefined)) {
//       throw new Error('Invalid day of the week provided');
//     }

//     // Find challenges created during the current week
//     const challenges = await Challenge.find({
//       createdAt: {
//         $gte: startOfWeek.toDate(),
//         $lte: endOfWeek.toDate()
//       }
//     });

//     // Filter challenges by the specified day of the week
//     const filteredChallenges = challenges.filter((challenge) => {
//       const createdDayOfWeek = moment(challenge.get('createdAt')).day();  // Get the day of the week (0=Sunday, 1=Monday, ..., 6=Saturday)
//       return daysArray.includes(createdDayOfWeek);  // Only keep challenges that match one of the specified days
//     });

//     console.log(`Challenges found for days: ${days.join(', ')}: `, filteredChallenges);  // Log the found challenges

//     return filteredChallenges;  // Return the filtered challenges
//   } catch (error) {
//     console.error("Error while fetching challenges by weekday: ", error);  // Log error
//     throw new Error('Error while fetching challenges by weekday: ' + error);
//   }
// };

// Service to calculate the challenge completion percentage based on activities
export const getChallengeCompletionPercentage = async (
  challengeId: string,
  days: string[],
  userId: string
): Promise<number> => {
  try {
    // Fetch activities for the given user and challenge within the specified days
    const activities = await Activity.find({
      userId: userId,
      challengeId: challengeId,  // Ensure that only activities related to the challenge are included
      createdAt: {
        $gte: moment().startOf('week').toDate(),
        $lte: moment().endOf('week').toDate(),
      }
    });

    // Filter activities based on the provided days of the week
    const activitiesInDays = activities.filter((activity) => {
      const activityDay = moment(activity.createdAt).format('dddd');
      return days.includes(activityDay);
    });

    // Calculate the total distance, calories, or duration from the activities
    let totalDistance = 0;
    let totalCalories = 0;
    let totalDuration = 0;

    activitiesInDays.forEach((activity) => {
      totalDistance += activity.distance || 0;
      totalCalories += activity.calories || 0;
      totalDuration += activity.duration || 0;
    });

    // Assume the challenge has a target distance, calories, or duration.
    // You should adjust this based on the actual fields in your `Challenge` schema.
    const challenge = await Challenge.findById(challengeId);
    const targetDistance = challenge?.targetDistance || 0;  // Use correct property name
    const targetCalories = challenge?.targetCalories || 0;  // Use correct property name
    const targetDuration = challenge?.targetDuration || 0;  // Use correct property name

    // Calculate completion percentage (based on distance, calories, or duration)
    let completionPercentage = 0;

    // Use the metric that fits your challenge type
    if (targetDistance > 0) {
      completionPercentage = (totalDistance / targetDistance) * 100;
    } else if (targetCalories > 0) {
      completionPercentage = (totalCalories / targetCalories) * 100;
    } else if (targetDuration > 0) {
      completionPercentage = (totalDuration / targetDuration) * 100;
    }

    return Math.min(Number(completionPercentage.toFixed(2)), 100); //with parcent
  } catch (error) {
    throw new Error('Error calculating challenge completion: ' + error);
  }
};



export const getTotalCompletionForDayFromDB = async (date: moment.Moment) => {
  try {
    const startOfDay = date.clone().startOf('day');
    const endOfDay = date.clone().endOf('day');

    const challenges = await Challenge.find({});
    if (challenges.length === 0) {
      console.log('No challenges found');
      return 0;
    }

    let totalProgress = 0;

    for (const challenge of challenges) {
      // Only include activities tied to this challenge
      const activities = await Activity.find({
        challengeId: challenge._id,
        createdAt: {
          $gte: startOfDay.toDate(),
          $lte: endOfDay.toDate()
        }
      });

      if (activities.length === 0) {
        console.log(`No activities for challenge ${challenge.name}`);
        continue;
      }

      const totalDuration = activities.reduce((sum, a) => sum + a.duration, 0);
      const totalDistance = activities.reduce((sum, a) => sum + (a.distance ?? 0), 0);
      const totalCalories = activities.reduce((sum, a) => sum + a.calories, 0);

      const durationProgress = (totalDuration / challenge.targetDuration) * 100;
      const distanceProgress = (totalDistance / challenge.targetDistance) * 100;
      const caloriesProgress = (totalCalories / challenge.targetCalories) * 100;

      const challengeProgress = (durationProgress + distanceProgress + caloriesProgress) / 3;
      totalProgress += challengeProgress;
    }

    const totalCompletionPercentage = totalProgress / challenges.length;
    return isNaN(totalCompletionPercentage) ? 0 : Math.min(totalCompletionPercentage, 100);

  } catch (error) {
    console.error("Error calculating completion percentage:", error);
    throw new Error('Failed to calculate completion percentage: ' + error);
  }
};


