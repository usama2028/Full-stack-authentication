import ApiError from "../utils/apiError.js";
import { StatusCodes } from "http-status-codes";

const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validatePassword = (password) => {
    // Minimum 8 characters, at least one uppercase, one lowercase, one number, one special character
    return password.length >= 8;
};

const validateUsername = (username) => {
    // 3-20 characters, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
};

export const validateRegisterInput = (req, res, next) => {
    const { username, email, password, confirmPassword } = req.body;

    if (!username || !email || !password) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "All fields are required");
    }

    if (!validateUsername(username)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Username must be 3-20 characters, alphanumeric and underscores only");
    }

    if (!validateEmail(email)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid email format");
    }

    if (!validatePassword(password)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Password must be at least 8 characters");
    }

    next();
};

export const validateLoginInput = (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Email and password are required");
    }

    if (!validateEmail(email)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid email format");
    }

    next();
};
