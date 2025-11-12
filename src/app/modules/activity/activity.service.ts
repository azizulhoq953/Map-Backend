import { Activity } from './activity.model';
import { Op } from 'sequelize';
import moment from 'moment';
import { Challenge } from './challange.model';
import mongoose from 'mongoose';
interface IActivityPayload {
  duration: number;
  calories: number;
  userId: string;
  weather?: string;
  distance?: number;
  challengeId?: string; 
  location?: {
    type: string;
    coordinates: number[];
  };
  createdAt?: Date
}

export const createActivityToDB = async (payload: IActivityPayload) => {
  // Save the activity to the database, automatically including the userId
  const activity = await Activity.create(payload);
  return activity;
};


export const updateActivityToDB = async (id: string, payload: Partial<IActivityPayload>) => {
  const activity = await Activity.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true
  });

  return activity;
};

//getActivityByIdFromDB
export const getActivityByIdFromDB = async (id: string) => {
  const activity = await Activity.findById(id);
  if (!activity) {
    throw new Error('Activity not found');
  }
  return activity;
};

// getuserallActivitiesFromDB
// Service: getUserAllActivitiesFromDB
// export const getUserAllActivitiesFromDB = async (userId: string) => {
//   // Fetch activities created by a specific user, sorted by the most recent first
//   const activities = await Activity.find({ userId }).sort({ createdAt: -1 });
//   return activities;
// };


export const getUserAllActivitiesFromDB = async (userId: string, startDate?: string, endDate?: string, days?: string[]) => {
  try {
    // Set default start and end dates (default to today if not provided)
    const today = moment().startOf('day');
    const defaultStartDate = today.clone().startOf('day');  // Start of today
    const defaultEndDate = today.clone().endOf('day');    // End of today

    // If startDate and endDate are provided, use them; otherwise, default to today
    const actualStartDate = startDate ? moment(startDate).startOf('day') : defaultStartDate;
    const actualEndDate = endDate ? moment(endDate).endOf('day') : defaultEndDate;

    // Fetch activities created by a specific user in the given date range
    const activities = await Activity.find({
      userId: userId,
      createdAt: { $gte: actualStartDate.toDate(), $lte: actualEndDate.toDate() }
    }).sort({ createdAt: -1 });  // Sort by most recent activities first

    // If no days filter is provided, return all activities within the date range
    if (!days || days.length === 0) {
      return activities;
    }

    // Filter activities based on the provided days of the week (e.g., Sunday, Monday, etc.)
    const filteredActivities = activities.filter((activity) => {
      const dayOfWeek = moment(activity.createdAt).day();  // Get the day of the week (0=Sunday, 1=Monday, ..., 6=Saturday)
      return days.includes(moment().isoWeekday(dayOfWeek).format('dddd'));  // Filter based on specified days (e.g., "Sunday", "Monday", etc.)
    });

    return filteredActivities;
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw new Error('Error fetching activities from the database.');
  }
};
// export const getActivitiesFromDB = async () => {
//   const activities = await Activity.find();
//   return activities;
// };
export const getActivitiesFromDB = async (userId: string) => {
  try {
    // Get the start and end of today (startOf and endOf to consider the whole day)
    const today = moment().startOf('day');  // Start of today (midnight)
    const sevenDaysAgo = moment().subtract(7, 'days').startOf('day');  // Start of 7 days ago (midnight)

    // Fetch activities for the specific user in the last 7 days
    const activities = await Activity.find({
      userId: userId,  // Filter by userId
      createdAt: { $gte: sevenDaysAgo.toDate(), $lt: today.toDate() }  // Activities created in the last 7 days
    }).sort({ createdAt: -1 });  // Sort by most recent activities

    if (!activities.length) {
      return []; // No activities found
    }

    // Filter for specific days (e.g., Sunday, Monday, Saturday)
    const filteredActivities = activities.filter((activity) => {
      const dayOfWeek = moment(activity.createdAt).day();  // Get the day of the week (0=Sunday, 1=Monday, ..., 6=Saturday)
      return [0, 1, 6].includes(dayOfWeek);  // Filter for Sunday (0), Monday (1), and Saturday (6)
    });

    return filteredActivities;
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw new Error('Error fetching activities from the database.');
  }
};


export const getLastCreatedActivityTodayFromDB = async (userId: string) => {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  const activity = await Activity.findOne({
    userId: userId, 
    createdAt: {
      $gte: startOfDay,
      $lte: endOfDay
    }
  }).sort({ createdAt: -1 }); 

  if (activity) {
    return activity; 
  } else {
    return {
      _id: null,
      duration: '',
      distance: '',
      weather: '',
      calories: '',
      createdAt: null,
      updatedAt: null,
    };
  }
};



export const getWeeklyStatsFromDB = async (userId: string) => {
  try {
    // Get the start and end of the last 7 days (including today)
    const endDate = moment().endOf('day'); // Today
    const startDate = moment().subtract(7, 'days').startOf('day'); // 7 days ago
    
    // Fetch activities for the last 7 days for a specific user
    const activities = await Activity.find({
      userId: userId, 
      createdAt: {
        $gte: startDate.toDate(),
        $lte: endDate.toDate(),
      }
    });
    
    // Initialize stats for the total hours, kilometers, and calories
    let totalDuration = 0;  // in minutes
    let totalDistance = 0;  // in kilometers
    let totalCalories = 0;
    
    // Initialize an array for the daily distance (for the graph)
    // FIXED: Create separate objects for each day instead of referencing the same object
    const weeklyStats = Array(7).fill(null).map(() => ({ distance: 0 }));
    
    // Loop through the activities and aggregate data
    activities.forEach((activity) => {
      const activityDate = moment(activity.get('createdAt'));
      const dayOfWeek = activityDate.day();  // Get day of the week (0 = Sunday, 6 = Saturday)
      
      // Ensure the distance is added to the correct day
      const distance = activity.get('distance') || 0;
      weeklyStats[dayOfWeek].distance += distance; // Add the distance for the correct day
      
      totalDistance += distance;  // Total distance for the entire week
      totalDuration += activity.duration || 0;
      totalCalories += activity.calories || 0;  
    });
    
    // Convert totalDuration to hours (from minutes)
    const totalHours = (totalDuration / 60).toFixed(2);
    
    // Prepare the weekly stats (total hours, km, and calories)
    const totalStats = {
      hours: totalHours,
      km: totalDistance,
      calories: totalCalories
    };
    
    // Day names for the X-axis
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    // Prepare the graph data for the X-axis (days of the week) and Y-axis (total kilometers)
    const graphData = weeklyStats.map((stat, index) => ({
      x: index,  // Day of the week (0 = Sunday, 6 = Saturday)
      y: stat.distance  // Distance in kilometers for that day, 0 if no activity
    }));
    
    // Format the graph data as FlSpot(x, y)
    const formattedGraphData = graphData.map((data) => `FlSpot(${data.x}, ${data.y})`);
    
    // Return both the total stats and graph data
    return {
      totalStats,
      graphData: formattedGraphData  // Return the graph data in the required format
    };
  } catch (error) {
    console.error('Error fetching weekly statistics:', error);
    throw new Error('Error while fetching weekly statistics: ' + error);
  }
};


// Service: getUserLifetimeActivitySummary
export const getUserLifetimeActivitySummary = async (userId: string) => {
  try {
    // Aggregation to calculate the lifetime summary for the user
    const summary = await Activity.aggregate([
      {
        $match: { userId: new mongoose.Types.ObjectId(userId) },  // Match activities for the specific user
      },
      {
        $group: {
          _id: null,  // Aggregate everything together
          totalDuration: { $sum: "$duration" },
          totalDistance: { $sum: "$distance" },
          totalCalories: { $sum: "$calories" },
        },
      },
      {
        $project: {
          _id: 0,  // Remove the _id field
          totalDuration: 1,
          totalDistance: 1,
          totalCalories: 1,
        },
      },
    ]);

    // If no activities found, return zero values for all fields
    if (summary.length === 0) {
      return {
        totalDuration: 0,
        totalDistance: 0,
        totalCalories: 0,
      };
    }

    // Return the aggregated results
    return summary[0];
  } catch (error) {
    throw new Error('Error fetching lifetime activity summary: ' + error);
  }
};


//today total activity
// Service: getTodayActivitySummary
export const getTodayActivitySummary = async (userId: string) => {
  try {
    // Get the start and end of today's date
    const todayStart = moment().startOf('day').toDate();
    const todayEnd = moment().endOf('day').toDate();

    // Fetch today's activities for the specific user
    const summary = await Activity.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId), // Match by userId
          createdAt: { $gte: todayStart, $lt: todayEnd }, // Filter activities from today
        },
      },
      {
        $group: {
          _id: null, // No grouping, just aggregate all the matching documents
          totalDuration: { $sum: "$duration" },
          totalDistance: { $sum: "$distance" },
          totalCalories: { $sum: "$calories" },
          createdAt: { $first: "$createdAt" }, // Get the first createdAt, which is the latest activity
        },
      },
      {
        $project: {
          _id: 0, // Exclude the _id field
          totalDuration: 1,
          totalDistance: 1,
          totalCalories: 1,
          createdAt: 1
        },
      },
    ]);

    // If no activities for today, return zero values
    if (summary.length === 0) {
      return {
        totalDuration: 0,
        totalDistance: 0,
        totalCalories: 0,
        createdAt: null,
      };
    }

    // Return the aggregated result for today, including last created activity date
    const result = summary[0];
    const lastActivityDate = moment(result.createdAt).format('default'); // Format to readable date

    return {
      totalDuration: result.totalDuration,
      totalDistance: result.totalDistance,
      totalCalories: result.totalCalories,
      createdAt: lastActivityDate, // The date of the last created activity
    };
  } catch (error) {
    throw new Error('Error fetching today\'s activity summary: ' + error);
  }
};
