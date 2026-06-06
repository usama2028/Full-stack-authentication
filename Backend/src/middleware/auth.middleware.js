
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import ApiError from "../utils/apiError.js";

const VerifyJwt = async (req, res, next) => {
    try {
        const token = req.cookies.accessToken || req.headers.authorization?.replace("Bearer ", "");
        
        if (!token) {
            throw new ApiError(StatusCodes.UNAUTHORIZED, "No token provided");
        }
        
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        
        if (!decodedToken) {
            throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid token");
        }
        
        const user = await User.findById(decodedToken.id);
        
        if (!user) {
            throw new ApiError(StatusCodes.UNAUTHORIZED, "User not found");
        }
        
        req.user = user;
        next();

    } catch (error) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, error.message || "Invalid token");
    }
}

export default VerifyJwt;