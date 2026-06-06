
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import AsyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";
import { StatusCodes } from "http-status-codes";
import uploadTOCloudinary from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";

const generateToken=async(user)=>{
    const accessToken=user.generateAccessToken();
    if(!accessToken){
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"Failed to generate access token");
    }
    const refreshToken=user.generateRefreshToken();
    if(!refreshToken){
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"Failed to generate refresh token");
    }
    user.refreshToken=refreshToken;
    await user.save({validateBeforeSave:false});
    return {accessToken,refreshToken};
}

const registerUser=AsyncHandler(async(req,res)=>{
    const {username,email,password}=req.body;
    
    if(!username ||!email ||!password){
        throw new ApiError(StatusCodes.BAD_REQUEST,"All fields are required");
    }

    const emailRegex=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(email)){
        throw new ApiError(StatusCodes.BAD_REQUEST,"Invalid email format");
    }

    if(password.length<8){
        throw new ApiError(StatusCodes.BAD_REQUEST,"Password must be at least 8 characters");
    }

    const existingUser=await User.findOne({$or:[{email},{username}]});
    if(existingUser){
        throw new ApiError(StatusCodes.CONFLICT,"User already exists with this email or username");
    }

    let userImage="";
    if(req.file?.path){
        const profileImageUrl=await uploadTOCloudinary(req.file.path);
        if(!profileImageUrl){
            throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"Failed to upload profile image");
        }
        userImage=profileImageUrl.secure_url;
    }

    const newUser=await User.create({
        username:username.toLowerCase(),
        email:email.toLowerCase(),
        password,
        userImage,
    })

    const createdUser=await User.findById(newUser._id).select("-password -refreshToken");

    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED,"User registered successfully",createdUser)
    );
})

const loginUser=AsyncHandler(async(req,res)=>{
    const {email,password}=req.body;
    
    if(!email ||!password){
        throw new ApiError(StatusCodes.BAD_REQUEST,"Email and password are required");
    }

    const user=await User.findOne({email:email.toLowerCase()});
    if(!user){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"Invalid email or password");
    }

    const isPasswordValid=await user.comparePassword(password);
    if(!isPasswordValid){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"Invalid email or password");
    }

    const tokens=await generateToken(user);

    const loggedInUser=await User.findById(user._id).select("-password -refreshToken");

    const options={
        httpOnly:true,
        secure:true,
        sameSite:"Strict",
    }

    return res.status(StatusCodes.OK)
        .cookie("refreshToken",tokens.refreshToken,options)
        .cookie("accessToken",tokens.accessToken,options)
        .json(new ApiResponse(StatusCodes.OK,"User logged in successfully",{user:loggedInUser,accessToken:tokens.accessToken}));
})

const logoutUser=AsyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {$unset:{refreshToken:1}},
        {new:true}
    );
    
    const options={
        httpOnly:true,
        secure:true,
        sameSite:"Strict",
    }
    
    return res.status(StatusCodes.OK)
        .clearCookie("refreshToken",options)
        .clearCookie("accessToken",options)
        .json(new ApiResponse(StatusCodes.OK,"User logged out successfully",{}));
})

const refreshAccessToken=AsyncHandler(async(req,res)=>{
    const incomingRefreshToken=req.cookies.refreshToken;
    
    if(!incomingRefreshToken){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"No refresh token provided");
    }
    
    const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET);
    if(!decodedToken){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"Invalid refresh token");
    }
    
    const user=await User.findById(decodedToken.id);
    if(!user){
        throw new ApiError(StatusCodes.NOT_FOUND,"User not found");
    }
    
    if(user.refreshToken!==incomingRefreshToken){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"Refresh token expired or invalid");
    }
    
    const tokens=await generateToken(user);
    const options={
        httpOnly:true,
        secure:true,
        sameSite:"Strict",
    }
    
    return res.status(StatusCodes.OK)
        .cookie("refreshToken",tokens.refreshToken,options)
        .cookie("accessToken",tokens.accessToken,options)
        .json(new ApiResponse(StatusCodes.OK,"Token refreshed successfully",{accessToken:tokens.accessToken}));
})

const getUserProfile=AsyncHandler(async(req,res)=>{
    const user=await User.findById(req.user._id).select("-password -refreshToken");
    if(!user){
        throw new ApiError(StatusCodes.NOT_FOUND,"User not found");
    }
    return res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK,"User profile retrieved successfully",user));
});

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    getUserProfile
};