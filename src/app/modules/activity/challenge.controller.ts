import { Request, Response } from 'express';
import * as ChallengeService from './challenge.service';
import { Moment } from 'moment';
import moment from 'moment';
import { Challenge } from './challange.model';
// Controller for creating a new challenge
// export const createChallengeController = async (req: Request, res: Response) => {
//   try {
//     const challengeData = req.body;
//     // const userId = req.user.id;
//     // Call the service to create a challenge
//     const challenge = await ChallengeService.createChallengeService(challengeData);

//     // Respond with success message
//     res.status(201).json({
//       success: true,
//       message: 'Challenge created successfully',
//       data: challenge
//     });
//   } catch (error) {
//     // Handle any errors that occur during the challenge creation process
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create challenge',
//       error: error
//     });
//   }
// };
export const createChallengeController = async (req: Request, res: Response) => {
  try {
    const challengeData = req.body;
    // Assuming userId is passed via req.user (auth middleware should ensure it's there)
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID not found in token'
      });
    }

    // Set userId from authenticated user
    challengeData.userId = req.user.id;

    // Call the service to create a challenge
    const challenge = await ChallengeService.createChallengeService(challengeData);

    // Respond with success message and include userId
    const challengeObj = challenge.toObject ? challenge.toObject() : challenge;
    res.status(201).json({
      success: true,
      message: 'Challenge created successfully',
      data: {
        _id: challengeObj._id,
        userId: challengeObj.userId,
        name: challengeObj.name,
        targetDuration: challengeObj.targetDuration,
        targetDistance: challengeObj.targetDistance,
        targetCalories: challengeObj.targetCalories,
        targetWeather: challengeObj.targetWeather,
        createdAt: challengeObj.createdAt,
        updatedAt: challengeObj.updatedAt
      }
    });
  } catch (error) {
    // Handle any errors that occur during the challenge creation process
    res.status(500).json({
      success: false,
      message: 'Failed to create challenge',
      error: error || error
    });
  }
};

// Controller to fetch challenge progress
export const getChallengeProgressController = async (req: Request, res: Response) => {
  try {
    const { challengeId } = req.params;

    // Call the service to get challenge progress
    const progress = await ChallengeService.getChallengeProgressService(challengeId);

    res.status(200).json({
      success: true,
      message: 'Challenge progress fetched successfully',
      data: progress
    });
  } catch (error) {
    // Handle errors if the progress fetch fails
    res.status(500).json({
      success: false,
      message: 'Failed to fetch challenge progress',
      error: error
    });
  }
};
// export const getLastCreatedChallengeTodayController = async (req: Request, res: Response) => {
//   try {
//     // Check if req.user is set
//     if (!req.user || !req.user.id) {
//       return res.status(401).json({
//         success: false,
//         message: 'Unauthorized: User ID not found in token'
//       });
//     }

//     const userId = req.user.id;

//     // Call the service to fetch the last created challenge for the user
//     const challenge = await ChallengeService.getLastCreatedChallengeTodayFromDB();

//     console.log("Last created challenge for today: ", challenge);  // Log the fetched challenge

//     res.status(200).json({
//       success: true,
//       message: 'Last created challenge for today fetched successfully',
//       data: challenge
//     });
//   } catch (error: any) {
//     console.error("Error in getLastCreatedChallengeTodayController: ", error);  // Log error
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch the last created challenge for today',
//       error: error.message || error
//     });
//   }
// };

export const getLastCreatedChallengeTodayController = async (req: Request, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID not found in token'
      });
    }

    const userId = req.user.id;

    // Call the service to fetch the last created challenge for the user today
    const challenge = await ChallengeService.getLastCreatedChallengeTodayFromDB(userId);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'No challenges created today',
        data: null
      });
    }

    // Respond with the last created challenge for today
    res.status(200).json({
      success: true,
      message: 'Last created challenge for today fetched successfully',
      data: {
        _id: challenge._id,
        userId: challenge.userId,
        name: challenge.name,
        targetDuration: challenge.targetDuration,
        targetDistance: challenge.targetDistance,
        targetCalories: challenge.targetCalories,
        targetWeather: challenge.targetWeather,
        createdAt: challenge.createdAt,
        updatedAt: challenge.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch the last created challenge for today',
      error: error || error
    });
  }
};



export const getChallengesByWeekdayController = async (req: Request, res: Response) => {
  try {
    // Check if req.user is set
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User ID not found in token'
      });
    }

    const { days } = req.query;
    const userId = req.user.id;  
    
    console.log("=== DEBUG getChallengesByWeekdayController ===");
    console.log("User ID: ", userId);
    console.log("Days query param: ", days);
    
    if (!days) {
      const today = moment().format('dddd');  // Get today's weekday name (e.g., 'Monday', 'Saturday')
      console.log("No days specified, using today: ", today);
      return await getChallengesByWeekdayControllerForToday(today, userId, res);
    }
    
    // Handle single or multiple days in the query (e.g., 'Saturday' or 'Saturday,Sunday')
    const daysArrayRaw = Array.isArray(days) ? days : [days];
    const daysArray: string[] = daysArrayRaw.map(String);
    
    console.log("Days array: ", daysArray);
    
    // Use the alternative approach that filters by creation day
    const challenges = await ChallengeService.getChallengesByWeekdayAlternative(daysArray, userId);
    
    console.log("Challenges found: ", challenges.length);
    
    // For each challenge, calculate the completion percentage based on activities
    const challengesWithCompletion = await Promise.all(
      challenges.map(async (challenge) => {
        const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
          String(challenge._id),
          daysArray,
          userId
        );
        return {
          ...challenge.toObject(),
          completionPercentage: completedPercentage
        };
      })
    );
    
    res.status(200).json({
      success: true,
      message: `Challenges for the specified weekdays fetched successfully`,
      data: challengesWithCompletion
    });
  } catch (error: any) {
    console.error("Error in getChallengesByWeekdayController: ", error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch challenges',
      error: error.message || error
    });
  }
};

const getChallengesByWeekdayControllerForToday = async (today: string, userId: string, res: Response) => {
  try {
    console.log("=== DEBUG getChallengesByWeekdayControllerForToday ===");
    console.log("Today: ", today);
    console.log("User ID: ", userId);
    
    // First, let's try getting today's challenges specifically
    const todaysChallenges = await ChallengeService.getTodaysChallengesFromDB(userId);
    console.log("Today's challenges count: ", todaysChallenges.length);
    
    // Also try the weekday approach
    const weekdayChallenges = await ChallengeService.getChallengesByWeekdayAlternative([today], userId);
    console.log("Weekday challenges count: ", weekdayChallenges.length);
    
    // Use today's challenges if available, otherwise use weekday challenges
    const challenges = todaysChallenges.length > 0 ? todaysChallenges : weekdayChallenges;
    
    // For each challenge, calculate the completion percentage based on activities
    const challengesWithCompletion = await Promise.all(
      challenges.map(async (challenge) => {
        const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
          String(challenge._id),
          [today],
          userId
        );
        return {
          ...challenge.toObject(),
          completionPercentage: completedPercentage
        };
      })
    );
    
    res.status(200).json({
      success: true,
      message: `Challenges for today (${today}) fetched successfully`,
      data: challengesWithCompletion
    });
  } catch (error: any) {
    console.error("Error in getChallengesByWeekdayControllerForToday: ", error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch challenges for today',
      error: error.message || error
    });
  }
};

//day waised filter
// export const getChallengesByDateAndDaysController = async (req: Request, res: Response) => {
//   try {
//     const { startDate, endDate, days } = req.query;

//     if (!startDate || !endDate || !days) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide startDate, endDate, and days parameters.'
//       });
//     }

//     // Parse the days from the query
    // const daysArray = Array.isArray(days) ? days : [days]; // Handle single or multiple days
    // const daysStringArray = daysArray.map(String); // Ensure all elements are strings

//     // Call the service to fetch challenges by date range and days
//     const challenges = await ChallengeService.getChallengesByDateAndDaysFromDB(startDate as string, endDate as string, daysStringArray);

//     res.status(200).json({
//       success: true,
//       message: 'Challenges fetched successfully',
//       data: challenges
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges',
//       error: error.message || error
//     });
//   }
// };
// export const getChallengesByWeekdayController = async (req: Request, res: Response) => {
//   try {
//     const { days } = req.query;

//     if (!days) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide days query parameter (e.g., Saturday, Sunday).'
//       });
//     }

//     // Handle single or multiple days in the query (e.g., 'Saturday' or 'Saturday,Sunday')
//     const daysArrayRaw = Array.isArray(days) ? days : [days];
//     const daysArray: string[] = daysArrayRaw.map(String);

//     // Call the service to get challenges for the specified weekdays
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB(daysArray);

//     res.status(200).json({
//       success: true,
//       message: `Challenges for the specified weekdays fetched successfully`,
//       data: challenges
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges',
//       error: error.message || error
//     });
//   }
// };

// export const getChallengesByWeekdayController = async (req: Request, res: Response) => {
//   try {
//     const { days } = req.query;

//     // If no days are provided, default to today's day
//     if (!days) {
//       const today = moment().format('dddd');  // Get today's weekday name (e.g., 'Monday', 'Saturday')
//       return await getChallengesByWeekdayControllerForToday(today, res);  // Call a helper function to fetch challenges for today
//     }

//     // Handle single or multiple days in the query (e.g., 'Saturday' or 'Saturday,Sunday')
//     const daysArrayRaw = Array.isArray(days) ? days : [days];
//     const daysArray: string[] = daysArrayRaw.map(String);

//     // Call the service to get challenges for the specified weekdays
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB(daysArray);

//     res.status(200).json({
//       success: true,
//       message: `Challenges for the specified weekdays fetched successfully`,
//       data: challenges
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges',
//       error: error.message || error
//     });
//   }
// };

// // Helper function to handle fetching challenges for today's day if no days are provided
// const getChallengesByWeekdayControllerForToday = async (today: string, res: Response) => {
//   try {
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB([today]);

//     res.status(200).json({
//       success: true,
//       message: `Challenges for today (${today}) fetched successfully`,
//       data: challenges
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges for today',
//       error: error.message || error
//     });
//   }
// };




// export const getChallengesByWeekdayController = async (req: Request, res: Response) => {
//   try {
//     // Check if req.user is set
//     if (!req.user || !req.user.id) {
//       return res.status(401).json({
//         success: false,
//         message: 'Unauthorized: User ID not found in token'
//       });
//     }

//     const { days } = req.query;
//     const userId = req.user.id;  
    
//     if (!days) {
//       const today = moment().format('dddd');  // Get today's weekday name (e.g., 'Monday', 'Saturday')
//       return await getChallengesByWeekdayControllerForToday(today, userId, res);  // Pass userId along with the day
//     }
    
//     // Handle single or multiple days in the query (e.g., 'Saturday' or 'Saturday,Sunday')
//     const daysArrayRaw = Array.isArray(days) ? days : [days];
//     const daysArray: string[] = daysArrayRaw.map(String);
    
//     // Call the service to get challenges for the specified weekdays and filter by userId
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB(daysArray, userId); // Pass userId here
    
//     // For each challenge, calculate the completion percentage based on activities
//     const challengesWithCompletion = await Promise.all(
//       challenges.map(async (challenge) => {
//         const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
//           String(challenge._id),
//           daysArray,
//           userId  // Pass userId to calculate completion based on user's activities
//         );
//         return {
//           ...challenge.toObject(),
//           completionPercentage: completedPercentage
//         };
//       })
//     );
    
//     res.status(200).json({
//       success: true,
//       message: `Challenges for the specified weekdays fetched successfully`,
//       data: challengesWithCompletion
//     });
//   } catch (error: any) {
//     console.error("Error in getChallengesByWeekdayController: ", error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges',
//       error: error.message || error
//     });
//   }
// };

// const getChallengesByWeekdayControllerForToday = async (today: string, userId: string, res: Response) => {
//   try {
//     // Call the service to get challenges for the specific user and day
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB([today], userId); // Pass userId here
    
//     // For each challenge, calculate the completion percentage based on activities
//     const challengesWithCompletion = await Promise.all(
//       challenges.map(async (challenge) => {
//         const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
//           String(challenge._id),
//           [today],
//           userId  // Pass userId to calculate completion based on user's activities
//         );
//         return {
//           ...challenge.toObject(),
//           completionPercentage: completedPercentage
//         };
//       })
//     );
    
//     res.status(200).json({
//       success: true,
//       message: `Challenges for today (${today}) fetched successfully`,
//       data: challengesWithCompletion
//     });
//   } catch (error: any) {
//     console.error("Error in getChallengesByWeekdayControllerForToday: ", error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges for today',
//       error: error.message || error
//     });
//   }
// };


// export const getChallengesByWeekdayController = async (req: Request, res: Response) => {
//   try {
//     const { days } = req.query;
//     const userId = req.user.id;  

//     if (!days) {
//       const today = moment().format('dddd');  // Get today's weekday name (e.g., 'Monday', 'Saturday')
//       return await getChallengesByWeekdayControllerForToday(today, userId, res);  // Pass userId along with the day
//     }

//     // Handle single or multiple days in the query (e.g., 'Saturday' or 'Saturday,Sunday')
//     const daysArrayRaw = Array.isArray(days) ? days : [days];
//     const daysArray: string[] = daysArrayRaw.map(String);

//     // Call the service to get challenges for the specified weekdays and filter by userId
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB(daysArray);

//     // For each challenge, calculate the completion percentage based on activities
//     const challengesWithCompletion = await Promise.all(
//       challenges.map(async (challenge) => {
//         const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
//           String(challenge._id),
//           daysArray,
//           userId  // Pass userId to calculate completion based on user's activities
//         );
//         return {
//           ...challenge.toObject(),
//           completionPercentage: completedPercentage
//         };
//       })
//     );

//     res.status(200).json({
//       success: true,
//       message: `Challenges for the specified weekdays fetched successfully`,
//       data: challengesWithCompletion
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges',
//       error: error.message || error
//     });
//   }
// };


// const getChallengesByWeekdayControllerForToday = async (today: string, userId: string, res: Response) => {
//   try {
//     // Call the service to get challenges for the specific user and day
//     const challenges = await ChallengeService.getChallengesByWeekdayFromDB([today]);

//     // For each challenge, calculate the completion percentage based on activities
//     const challengesWithCompletion = await Promise.all(
//       challenges.map(async (challenge) => {
//         const completedPercentage = await ChallengeService.getChallengeCompletionPercentage(
//           String(challenge._id),
//           [today],
//           userId  // Pass userId to calculate completion based on user's activities
//         );
//         return {
//           ...challenge.toObject(),
//           completionPercentage: completedPercentage
//         };
//       })
//     );

//     res.status(200).json({
//       success: true,
//       message: `Challenges for today (${today}) fetched successfully`,
//       data: challengesWithCompletion
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch challenges for today',
//       error: error.message || error
//     });
//   }
// };


//whole day waise show parcentage
export const getTotalCompletionForDayController = async (req: Request, res: Response) => {
  try {
    const { date } = req.query; 

    const dateString = Array.isArray(date) ? date[0] : date;
    const targetDate = dateString ? moment(String(dateString), 'YYYY-MM-DD') : moment().startOf('day'); // Default to today's date if not provided

    const totalCompletionPercentage = await ChallengeService.getTotalCompletionForDayFromDB(targetDate);

    res.status(200).json({
      success: true,
      message: `Total completion percentage for ${targetDate.format('YYYY-MM-DD')} fetched successfully`,
      data: { totalCompletionPercentage }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch total completion percentage',
      error: error.message || error
    });
  }
};
