import { Request, Response } from 'express';
import httpStatus from 'http-status-codes';
import * as ActivityService from './activity.service';
import { Activity } from './activity.model';
import moment from 'moment';

export const createActivity = async (req: Request, res: Response) => {
  try {
    const { challengeId, duration, distance, calories, weather, location } = req.body;
    
    // Extract userId from the authenticated user (populated by the auth middleware)
    const userId = req.user.id;

    // Create activity and associate it with the userId
    const activity = await ActivityService.createActivityToDB({
      userId,   
      duration,
      distance, 
      calories,
      weather,
      location,
      challengeId,  
    });

    res.status(httpStatus.CREATED).json({
      success: true,
      message: 'Activity created successfully',
      data: activity
    });
  } catch (error: any) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to create activity',
      error: error.message
    });
  }
};


export const updateActivity = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const updated = await ActivityService.updateActivityToDB(id, req.body);

    if (!updated) {
      res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Activity updated successfully',
      data: updated
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update activity',
      error: error.message
    });
  }
};
export const getActivity = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const activity = await ActivityService.getActivityByIdFromDB(id);

    if (!activity) {
      res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
      return;
    }

    res.status(200).json({ 
      success: true,
      message: 'Activity retrieved successfully',
      data: activity
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve activity',
      error: error.message
    });
  }
};

export const getUserActivities = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user.id;
    const activities = await ActivityService.getUserAllActivitiesFromDB(userId);

    res.status(200).json({
      success: true,
      message: 'Activities retrieved successfully',
      data: activities
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve activities',
      error: error.message
    });
  }
};



// export const getActivities = async (req: Request, res: Response) => {
//   try {
//     const userId = req.user.id;  // Extract userId from the authenticated user

//     // Fetch user-specific activities from the service
//     const activities = await ActivityService.getActivitiesFromDB(userId);

//     if (!activities || activities.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'No activities found for this user'
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: 'Activities fetched successfully',
//       data: activities
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch activities',
//       error: error.message
//     });
//   }
// };

export const getActivities = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;  // Extract userId from the authenticated user (via the 'auth' middleware)
    const { startDate, endDate, days } = req.query;

    // Convert days from query string to an array
    let daysArray: string[] = [];
    if (typeof days === 'string') {
      daysArray = days.split(',');
    } else if (Array.isArray(days)) {
      daysArray = days.flatMap(d => typeof d === 'string' ? d.split(',') : []);
    }

    // Fetch activities using the service with optional filters
    const activities = await ActivityService.getUserAllActivitiesFromDB(userId, startDate as string, endDate as string, daysArray);

    if (!activities || activities.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No activities found for this user'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Activities fetched successfully',
      data: activities
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activities',
      error: error.message
    });
  }
};



export const getLastCreatedActivityToday = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const activity = await ActivityService.getLastCreatedActivityTodayFromDB(userId);

    // Remove location, isGoal, and weather fields from the activity object if they exist
    if (activity) {
      if ('location' in activity) {
        activity.location = undefined;
      }
      if ('isGoal' in activity) {
        (activity as any).isGoal = undefined;
      }
      if ('weather' in activity) {
        activity.weather = undefined;
      }
    }

    res.status(200).json({
      success: true,
      message: activity._id ? 'Last created activity for today fetched successfully' : 'No activity created today, showing dummy data',
      data: activity
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch the last created activity for today',
      error: error.message
    });
  }
};

//statistics
// export const getWeeklyStatsController = async (req: Request, res: Response) => {
//   try {
//     const userId = req.user.id;  // Assuming req.user is populated by your auth middleware

//     // Call the service to get the weekly statistics and graph data for the specific user
//     const weeklyStats = await ActivityService.getWeeklyStatsFromDB(userId);

//     // Send back the response with total statistics and graph data
//     res.status(200).json({
//       success: true,
//       message: "Weekly statistics fetched successfully",
//       data: {
//         total: weeklyStats.totalStats,  // Total hours, km, and calories for the week
//         graphData: weeklyStats.graphData  // Graph data with x (day) and y (total kilometers)
//       }
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch weekly statistics',
//       error: error.message || error
//     });
//   }
// };
// Controller: getWeeklyStatsController
export const getWeeklyStatsController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;  // Extract userId from the authenticated user's token (via the 'auth' middleware)

    // Call the service to get weekly statistics and graph data for the specific user
    const weeklyStats = await ActivityService.getWeeklyStatsFromDB(userId);

    // Send back the response with total statistics and graph data
    res.status(200).json({
      success: true,
      message: "Weekly statistics fetched successfully",
      data: {
        total: weeklyStats.totalStats,  // Total hours, km, and calories for the week
        graphData: weeklyStats.graphData  // Graph data with x (day) and y (total kilometers)
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly statistics',
      error: error.message || error
    });
  }
};



//all activities
export const getUserLifetimeActivitySummaryController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;  
    const summary = await ActivityService.getUserLifetimeActivitySummary(userId);

    res.status(200).json({
      success: true,
      message: "Lifetime activity summary fetched successfully",
      data: summary,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching lifetime activity summary",
      error: error.message || error,
    });
  }
};

//today 's activities
export const getTodayActivitySummaryController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;  // Extract userId from the authenticated user (populated by the auth middleware)

    // Call the service to get today's activity summary
    const summary = await ActivityService.getTodayActivitySummary(userId);

    res.status(200).json({
      success: true,
      message: "Today's activity summary fetched successfully",
      data: summary,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching today's activity summary",
      error: error.message,
    });
  }
};