
// import colors from "colors";
// import { Server } from "socket.io";
// import { logger } from "../shared/logger";
// import { ActivityService } from "../../src/app/modules/activity/activity.service"; 
// import { Activity } from "../../src/app/modules/activity/activity.model"; 

// const socket = (io: Server) => {
//   io.on("connection", (socket) => {
//     logger.info(colors.blue("A user connected"));

//     // 📦 Handle challenge update
// socket.on("challengeUpdate", async (data) => {
//   try {
//     const { userId, incomingActivity, challengeId } = data;

//     if (!userId || !challengeId || !incomingActivity) {
//       return socket.emit("challengeProgress", {
//         success: false,
//         message: "Missing required fields",
//       });
//     }

//     const challenge = await Activity.findById(challengeId);
//     if (!challenge) {
//       return socket.emit("challengeProgress", {
//         success: false,
//         message: "Challenge not found",
//       });
//     }

//     // Save the incoming activity first
//     const savedActivity = await Activity.create({
//       userId,
//       distance: incomingActivity.distance,
//       duration: incomingActivity.duration,
//       calories: incomingActivity.calories,
//       weather: incomingActivity.weather || null,
//       location: incomingActivity.location || null,
//       date: new Date()
//     });

//     // Then compare saved activity to challenge
//     const percent = ActivityService.compareChallengeWithSocketData(
//       challenge,
//       savedActivity
//     );

//     const isCompleted = percent === 100;

//     // Send result back to frontend
//     socket.emit("challengeProgress", {
//       success: true,
//       userId,
//       percent,
//       isCompleted,
//       savedActivityId: savedActivity._id,
//     });

//   } catch (err) {
//     console.error("🚨 Socket error:", err);
//     socket.emit("challengeProgress", {
//       success: false,
//       message: "Server error while processing challenge",
//     });
//   }
// });


//     // ❌ disconnect
//     socket.on("disconnect", () => {
//       logger.info(colors.red("A user disconnected"));
//     });
//   });
// };

// export const socketHelper = { socket };
import colors from "colors";
import { Server } from "socket.io";
import { logger } from "../shared/logger";
import { ActivityService } from "../../src/app/modules/activity/activity.service"; 

const socket = (io: Server) => {
  io.on("connection", (socket) => {
    logger.info(colors.blue("A user connected"));

    // 📦 Handle challenge update with proper validation and comparison
    socket.on("challengeUpdate", async (data) => {
      try {
        const { userId, incomingActivity, challengeId } = data;

        // Validate required fields
        if (!userId || !challengeId || !incomingActivity) {
          return socket.emit("challengeProgress", {
            success: false,
            message: "Missing required fields: userId, challengeId, and incomingActivity are required",
          });
        }

        // Validate incoming activity data
        if (!incomingActivity.distance || !incomingActivity.duration || !incomingActivity.calories) {
          return socket.emit("challengeProgress", {
            success: false,
            message: "Incoming activity must include distance, duration, and calories",
          });
        }

        // Get the challenge activity to compare against
        const challenge = await ActivityService.getActivityById(challengeId);
        if (!challenge) {
          return socket.emit("challengeProgress", {
            success: false,
            message: "Challenge not found",
          });
        }

        // Validate location format if provided
        if (incomingActivity.location) {
          if (
            incomingActivity.location.type !== 'Point' ||
            !Array.isArray(incomingActivity.location.coordinates) ||
            incomingActivity.location.coordinates.length !== 2
          ) {
            return socket.emit("challengeProgress", {
              success: false,
              message: "Invalid location format",
            });
          }
        }

        // Save the incoming activity
        const savedActivity = await ActivityService.createActivity(userId, {
          distance: Number(incomingActivity.distance),
          duration: Number(incomingActivity.duration),
          calories: Number(incomingActivity.calories),
          weather: incomingActivity.weather || null,
          location: incomingActivity.location || null,
        });

        // Compare the challenge with the saved activity
        const comparisonPercent = ActivityService.compareChallengeWithSocketData(
          challenge,
          savedActivity
        );

        const isCompleted = comparisonPercent === 100;

        // Emit success response with detailed information
        socket.emit("challengeProgress", {
          success: true,
          userId,
          challengeId,
          savedActivityId: savedActivity._id,
          comparisonPercent,
          isCompleted,
          challenge: {
            distance: challenge.distance,
            duration: challenge.duration,
            calories: challenge.calories
          },
          savedActivity: {
            distance: savedActivity.distance,
            duration: savedActivity.duration,
            calories: savedActivity.calories
          },
          message: isCompleted ? "Challenge completed successfully!" : `Challenge ${comparisonPercent}% completed`
        });

        logger.info(colors.green(`Challenge update processed: ${comparisonPercent}% completed`));

      } catch (err: any) {
        console.error("🚨 Socket challengeUpdate error:", err);
        socket.emit("challengeProgress", {
          success: false,
          message: "Server error while processing challenge",
          error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
      }
    });

    // 📊 Handle real-time activity updates (for live tracking)
    socket.on("activityUpdate", async (data) => {
      try {
        const { userId, activityId, updateData } = data;

        if (!userId || !activityId || !updateData) {
          return socket.emit("activityUpdateResponse", {
            success: false,
            message: "Missing required fields",
          });
        }

        // Validate location format if being updated
        if (updateData.location) {
          if (
            updateData.location.type !== 'Point' ||
            !Array.isArray(updateData.location.coordinates) ||
            updateData.location.coordinates.length !== 2
          ) {
            return socket.emit("activityUpdateResponse", {
              success: false,
              message: "Invalid location format",
            });
          }
        }

        const updatedActivity = await ActivityService.updateActivity(activityId, updateData);

        if (!updatedActivity) {
          return socket.emit("activityUpdateResponse", {
            success: false,
            message: "Activity not found or update failed",
          });
        }

        socket.emit("activityUpdateResponse", {
          success: true,
          data: updatedActivity,
          message: "Activity updated successfully"
        });

        logger.info(colors.yellow(`Activity ${activityId} updated via socket`));

      } catch (err: any) {
        console.error("🚨 Socket activityUpdate error:", err);
        socket.emit("activityUpdateResponse", {
          success: false,
          message: "Server error while updating activity",
          error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
      }
    });

    // 📈 Handle weekly data request
    socket.on("getWeeklyData", async (data) => {
      try {
        const { userId } = data;

        if (!userId) {
          return socket.emit("weeklyDataResponse", {
            success: false,
            message: "User ID is required",
          });
        }

        const weeklyData = await ActivityService.getLast7DaysActivitiesGroupedByDay(userId);

        socket.emit("weeklyDataResponse", {
          success: true,
          data: weeklyData,
          message: "Weekly data fetched successfully"
        });

        logger.info(colors.cyan(`Weekly data sent for user ${userId}`));

      } catch (err: any) {
        console.error("🚨 Socket getWeeklyData error:", err);
        socket.emit("weeklyDataResponse", {
          success: false,
          message: "Server error while fetching weekly data",
          error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
      }
    });

    // ❌ Handle disconnect
    socket.on("disconnect", () => {
      logger.info(colors.red("A user disconnected"));
    });
  });
};

export const socketHelper = { socket };