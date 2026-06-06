import { Router } from "express";
import {registerUser,loginUser,logoutUser,refreshAccessToken,getUserProfile} from "../controller/user.controller.js";
import VerifyJwt from "../middleware/auth.middleware.js";
import upload from "../middleware/multer.middleware.js";
import { validateRegisterInput, validateLoginInput } from "../middleware/validate.middleware.js";

const router=Router();

// Public routes
router.route("/register").post(upload.single("profileImage"), validateRegisterInput, registerUser);
router.route("/login").post(validateLoginInput, loginUser);
router.route("/refresh-token").post(refreshAccessToken);

// Protected routes
router.route("/logout").post(VerifyJwt, logoutUser);
router.route("/profile").get(VerifyJwt, getUserProfile);

export default router;