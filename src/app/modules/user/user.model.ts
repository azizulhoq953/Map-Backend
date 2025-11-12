import { model, Schema } from "mongoose";
import { USER_ROLES } from "../../../enums/user";
import { IUser, UserModal } from "./user.interface";
import bcrypt from "bcrypt";
import ApiError from "../../../errors/ApiErrors";
import { StatusCodes } from "http-status-codes";
import config from "../../../config";

// const userSchema = new Schema<IUser, UserModal>(
//     {
//         name: {
//             type: String,
//             required: false,
//         },
//         role: {
//             type: String,
//             enum: Object.values(USER_ROLES),
//             required: true,
//         },
//         email: {
//             type: String,
//             required: false,
//             unique: true,
//             lowercase: true,
//         },
//         contact: { type: String },
//         password: {
//             type: String,
//             required: false,
//             select: 0,
//             minlength: 8,
//         },
//         profile: {
//             type: String,
//             default: 'https://res.cloudinary.com/dzo4husae/image/upload/v1733459922/zfyfbvwgfgshmahyvfyk.png',
//         },
//         verified: {
//             type: Boolean,
//             default: false,
//         },
//         private: {
//             type: Boolean,
//             default: true,
//         },
//         ruckingAbility:[{type: String , required: false }],
//         goals: [{ type: String,  required: false }],
//         trainingDays: [{ type: String, required: false }],
//         equipmentAvailable: [{ type: String, required: false }],
//         country: { type: String},
//         about: { type: String, default: ''},
//         occupation: { type: String, default: ''},
//         organization: { type: String},
//         education: { type: String},
//         relationship: { type: String},
//         authentication: {
//             type: {
//                 isResetPassword: {
//                     type: Boolean,
//                     default: false,
//                 },
//                 oneTimeCode: {
//                     type: Number,
//                     default: null,
//                 },
//                 expireAt: {
//                     type: Date,
//                     default: null,
//                 },
//             },
//             select: 0
//         },
//         location: {
//       type: {
//         type: String,
//         enum: ["Point"],
//         default: "Point",
//         required: false,
//       },
//       coordinates: {
//         type: [Number], 
//         default: [0, 0],
//         required: false,
//       },
//       weight: { 
//         type: Number, 
//         default: 0 ,
//         required: false,
//     },
//     },

//     locationAccessGranted: { type: Boolean, default: false },
        
//     },
//     {
//         timestamps: true
//     }
// )


//exist user check

const userSchema = new Schema<IUser, UserModal>(
    {
        name: {
            type: String,
            required: false,
        },
        role: {
            type: String,
            enum: Object.values(USER_ROLES),
            required: true,
        },
        email: {
            type: String,
            required: false,
            unique: true,
            lowercase: true,
        },
        contact: { type: String },
        password: {
            type: String,
            required: false,
            select: 0,
            minlength: 8,
        },
        profile: {
            type: String,
            default: 'https://res.cloudinary.com/dzo4husae/image/upload/v1733459922/zfyfbvwgfgshmahyvfyk.png',
        },
        verified: {
            type: Boolean,
            default: false,
        },
        private: {
            type: Boolean,
            default: true,
        },
        ruckingAbility: [{ type: String, required: false }],
        goals: [{ type: String, required: false }],
        trainingDays: [{ type: String, required: false }],
        equipmentAvailable: [{ type: String, required: false }],
        country: { type: String },
        about: { type: String, default: '' },
        occupation: { type: String, default: '' },
        organization: { type: String },
        education: { type: String },
        relationship: { type: String },
        authentication: {
            type: {
                isResetPassword: {
                    type: Boolean,
                    default: false,
                },
                oneTimeCode: {
                    type: Number,
                    default: null,
                },
                expireAt: {
                    type: Date,
                    default: null,
                },
            },
            select: 0
        },
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point",
                required: false,
            },
            coordinates: {
                type: [Number], 
                default: [0, 0],
                required: false,
            },
      
        },
              weight: { 
                type: Number, 
                default: 0 ,
                required: false,
            },

        locationAccessGranted: { type: Boolean, default: false, required: false },

        // Add activityStats field to track user activity stats
        activityStats: {
            totalDistance: { type: Number, default: 0 },
            totalCalories: { type: Number, default: 0 },
            totalDuration: { type: Number, default: 0 },
            totalActivities: { type: Number, default: 0 },
        },

    },
    {
        timestamps: true
    }
);
userSchema.statics.isExistUserById = async (id: string) => {
    const isExist = await User.findById(id);
    return isExist;
};
  
userSchema.statics.isExistUserByEmail = async (email: string) => {
    const isExist = await User.findOne({ email });
    return isExist;
};
  
//account check
userSchema.statics.isAccountCreated = async (id: string) => {
    const isUserExist:any = await User.findById(id);
    return isUserExist.accountInformation.status;
};
  
//is match password
userSchema.statics.isMatchPassword = async ( password: string, hashPassword: string): Promise<boolean> => {
    return await bcrypt.compare(password, hashPassword);
};
  
//check user
// userSchema.pre('save', async function (next) {
//     //check user
//     const isExist = await User.findOne({ email: this.email });
//     if (isExist) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'Email already exist!');
//     }
  
//     //password hash
//     this.password = await bcrypt.hash( this.password, Number(config.bcrypt_salt_rounds));
//     next();
// });


userSchema.pre('save', async function (next) {
    const user = this;

    if (!user.isModified('email')) {
        // If email is not changed, no need to check for duplicates
        return next();
    }

    // Check if email exists for other users (exclude current user's _id)
    const isExist = await User.findOne({ email: user.email, _id: { $ne: user._id } });
    if (isExist) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Email already exist!');
    }

    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, Number(config.bcrypt_salt_rounds));
    }

    next();
});
userSchema.index({ location: "2dsphere" });
export const User = model<IUser, UserModal>("User", userSchema)