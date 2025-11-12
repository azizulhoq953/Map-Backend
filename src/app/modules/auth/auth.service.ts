import bcrypt from 'bcrypt';
import { StatusCodes } from 'http-status-codes';
import { JwtPayload, Secret } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiErrors';
import { emailHelper } from '../../../helpers/emailHelper';
import { jwtHelper } from '../../../helpers/jwtHelper';
import { emailTemplate } from '../../../shared/emailTemplate';
import {
    IAuthResetPassword,
    ILoginData,
    IVerifyEmail
} from '../../../types/auth';
import cryptoToken from '../../../util/cryptoToken';
import generateOTP from '../../../util/generateOTP';
import { ResetToken } from '../resetToken/resetToken.model';
import { User } from '../user/user.model';

export interface IData<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data?: T;
    accessToken?: string;
    refreshToken?: string;
}


//login
const loginUserFromDB = async (payload: ILoginData) => {

    const { email, password } = payload;
    const isExistUser:any = await User.findOne({ email }).select('+password');
    if (!isExistUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
  
    //check verified and status
    if (!isExistUser.verified) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Please verify your account, then try to login again');
    }
  
    //check match password
    if ( password && !(await User.isMatchPassword(password, isExistUser.password))) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Password is incorrect!');
    }
  
    //create token
    const accessToken = jwtHelper.createToken(
        { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
        config.jwt.jwt_secret as Secret,
        config.jwt.jwt_expire_in as string
    );

    //create token
    const refreshToken = jwtHelper.createToken(
        { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
        config.jwt.jwtRefreshSecret as Secret,
        config.jwt.jwtRefreshExpiresIn as string
    );

    return { accessToken, refreshToken };
};

//forget password
const forgetPasswordToDB = async (email: string) => {

    const isExistUser = await User.isExistUserByEmail(email);
    if (!isExistUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
    }
  
    //send mail
    const otp = generateOTP();
    const value = {
        otp,
        email: isExistUser.email
    };

    const forgetPassword = emailTemplate.resetPassword(value);
    emailHelper.sendEmail(forgetPassword);
  
    //save to DB
    const authentication = {
        oneTimeCode: otp,
        expireAt: new Date(Date.now() + 3 * 60000)
    };
    await User.findOneAndUpdate({ email }, { $set: { authentication } });
};
  
//verify email
// const verifyEmailToDB = async (payload: IVerifyEmail) => {

//     const { email, oneTimeCode } = payload;
//     const isExistUser = await User.findOne({ email }).select('+authentication');
    
//     if (!isExistUser) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
//     }
  
//     if (!oneTimeCode) {
//         throw new ApiError( StatusCodes.BAD_REQUEST, 'Please give the otp, check your email we send a code');
//     }
  
//     if (isExistUser.authentication?.oneTimeCode !== oneTimeCode) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'You provided wrong otp');
//     }
  
//     const date = new Date();
//     if (date > isExistUser.authentication?.expireAt) {
//         throw new ApiError( StatusCodes.BAD_REQUEST, 'Otp already expired, Please try again');
//     }
  
//     let message;
//     let data;
    
  
//     if (!isExistUser.verified) {
//         await User.findOneAndUpdate(
//             { _id: isExistUser._id },
//             { verified: true, authentication: { oneTimeCode: null, expireAt: null } }
//         );
//         message = 'Email verify successfully';
//     } else {
//         await User.findOneAndUpdate(
//             { _id: isExistUser._id },
//             {
//                 authentication: {
//                     isResetPassword: true,
//                     oneTimeCode: null,
//                     expireAt: null,
//                 }
//             }
//         );
        
  
//         //create token ;
//         const createToken = cryptoToken();
//         await ResetToken.create({
//             user: isExistUser._id,
//             token: createToken,
//             expireAt: new Date(Date.now() + 5 * 60000),
//         });
        
//         message = 'Verification Successful: Please securely store and utilize this code for reset password';
//         data = createToken;
//     }
//     return { data, message };
// };

const verifyEmailToDB = async (payload: IVerifyEmail) => {
  const { email, oneTimeCode } = payload;
  const isExistUser = await User.findOne({ email }).select('+authentication');
  
  // Check if user exists
  if (!isExistUser) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
  }

  // Validate OTP
  if (!oneTimeCode) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      'Please provide the OTP. Check your email for the code.'
    );
  }

  // Check if OTP matches
  if (isExistUser.authentication?.oneTimeCode !== oneTimeCode) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Incorrect OTP provided');
  }

  // Check if OTP expired
  const date = new Date();
  if (date > isExistUser.authentication?.expireAt) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      'OTP has expired. Please request a new code.'
    );
  }

  let message;
  let data;
  let accessToken: string;
  let refreshToken: string;

  // Generate access and refresh tokens for both scenarios
  accessToken = jwtHelper.createToken(
    { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
    config.jwt.jwt_secret as Secret,
    config.jwt.jwt_expire_in as string
  );

  refreshToken = jwtHelper.createToken(
    { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
    config.jwt.jwtRefreshSecret as Secret,
    config.jwt.jwtRefreshExpiresIn as string
  );

  // If the user is not verified yet
  if (!isExistUser.verified) {
    // Update the user as verified and reset OTP
    await User.findOneAndUpdate(
      { _id: isExistUser._id },
      { verified: true, authentication: { oneTimeCode: null, expireAt: null } }
    );
    message = 'Email verified successfully';
    data = null; // No reset token needed for email verification
  } else {
    // If the user is already verified, initiate password reset flow
    await User.findOneAndUpdate(
      { _id: isExistUser._id },
      {
        authentication: {
          isResetPassword: true,
          oneTimeCode: null,
          expireAt: null,
        },
      }
    );

    // Create token for password reset flow
    const createToken = cryptoToken();
    await ResetToken.create({
      user: isExistUser._id,
      token: createToken,
      expireAt: new Date(Date.now() + 5 * 60000), // 5 minutes expiration
    });

    message = 'Verification successful: Please securely store this code for password reset';
    data = createToken; // This is the reset token generated for the user
  }

  // Return the required information
  return { 
    message, 
    data: {
      resetToken: data, // Reset token or null for email verification
      accessToken, // Access token (always present)
      refreshToken, // Refresh token (always present)
    }
  };
};

// const verifyEmailToDB = async (payload: IVerifyEmail) => {
//     const { email, oneTimeCode } = payload;
//     const isExistUser = await User.findOne({ email }).select('+authentication');
    
//     if (!isExistUser) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, "User doesn't exist!");
//     }

//     if (!oneTimeCode) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'Please provide the OTP. Check your email, we sent a code');
//     }

//     if (isExistUser.authentication?.oneTimeCode !== oneTimeCode) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'You provided the wrong OTP');
//     }

//     const date = new Date();
//     if (date > isExistUser.authentication?.expireAt) {
//         throw new ApiError(StatusCodes.BAD_REQUEST, 'OTP has already expired. Please try again');
//     }

//     let message;
//     let data;

//     // If user is not verified
//     if (!isExistUser.verified) {
//         await User.findOneAndUpdate(
//             { _id: isExistUser._id },
//             { verified: true, authentication: { oneTimeCode: null, expireAt: null } }
//         );
//         message = 'Email verified successfully';
//     } else {
//         await User.findOneAndUpdate(
//             { _id: isExistUser._id },
//             {
//                 authentication: {
//                     isResetPassword: true,
//                     oneTimeCode: null,
//                     expireAt: null,
//                 }
//             }
//         );

//         // Create token for reset password flow
//         const createToken = cryptoToken();
//         await ResetToken.create({
//             user: isExistUser._id,
//             token: createToken,
//             expireAt: new Date(Date.now() + 5 * 60000),
//         });

//         message = 'Verification successful: Please securely store and use this code for password reset';
//         data = createToken;
//     }

//     // Create access and refresh tokens
//     const accessToken = jwtHelper.createToken(
//         { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
//         config.jwt.jwt_secret as Secret,
//         config.jwt.jwt_expire_in as string
//     );

//     const refreshToken = jwtHelper.createToken(
//         { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
//         config.jwt.jwtRefreshSecret as Secret,
//         config.jwt.jwtRefreshExpiresIn as string
//     );

//     // Return the required data
//     return { 
//         accessToken, 
//         refreshToken, 
//         message, 
//         data
//     };
// };



  
//forget password
const resetPasswordToDB = async ( token: string, payload: IAuthResetPassword ) => {

    const { newPassword, confirmPassword } = payload;

    //isExist token
    const isExistToken = await ResetToken.isExistToken(token);
    if (!isExistToken) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, 'You are not authorized');
    }
  
    //user permission check
    const isExistUser = await User.findById(isExistToken.user).select('+authentication');
    if (!isExistUser?.authentication?.isResetPassword) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "You don't have permission to change the password. Please click again to 'Forgot Password'");
    }
  
    //validity check
    const isValid = await ResetToken.isExpireToken(token);
    if (!isValid) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Token expired, Please click again to the forget password');
    }
  
    //check password
    if (newPassword !== confirmPassword) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "New password and Confirm password doesn't match!");
    }
  
    const hashPassword = await bcrypt.hash( newPassword, Number(config.bcrypt_salt_rounds));
  
    const updateData = {
        password: hashPassword,
        authentication: {
            isResetPassword: false,
        }
    };
  
    await User.findOneAndUpdate(
        { _id: isExistToken.user }, 
        updateData,
        {new: true}
    );
};

const newAccessTokenToUser = async(token: string)=>{

    // Check if the token is provided
    if (!token) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Token is required!');
    }
  
    const verifyUser = jwtHelper.verifyToken(
      token,
      config.jwt.jwtRefreshSecret as Secret
    );
  
    const isExistUser = await User.findById(verifyUser?.id);
    if(!isExistUser){
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized access")
    }
  
    //create token
    const accessToken = jwtHelper.createToken(
      { id: isExistUser._id, role: isExistUser.role, email: isExistUser.email },
      config.jwt.jwt_secret as Secret,
      config.jwt.jwt_expire_in as string
    );
  
    return accessToken 
}
  
const resendVerificationEmailToDB = async (email:string) => {
  
    // Find the user by ID
    const existingUser:any = await User.findOne({email:email}).lean();
  
    if (!existingUser) {
        throw new ApiError(StatusCodes.NOT_FOUND, 'User with this email does not exist!',);
    }
  
    if (existingUser?.isVerified) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'User is already verified!');
    }
  
    // Generate OTP and prepare email
    const otp = generateOTP();
    const emailValues = {
        name: existingUser.firstName,
        otp,
        email: existingUser.email,
    };

    const accountEmailTemplate = emailTemplate.createAccount(emailValues);
    emailHelper.sendEmail(accountEmailTemplate);
  
    // Update user with authentication details
    const authentication = {
        oneTimeCode: otp,
        expireAt: new Date(Date.now() + 3 * 60000),
    };
  
    await User.findOneAndUpdate(
        { email: email },
        { $set: { authentication } },
        { new: true }
    );
  
    
};

export const AuthService = {
    verifyEmailToDB,
    loginUserFromDB,
    forgetPasswordToDB,
    resetPasswordToDB,
    newAccessTokenToUser,
    resendVerificationEmailToDB
};