import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app=express();

// CORS configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5174",
    credentials: true,
}));

// Middleware
app.use(cookieParser());
app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended:true, limit: "16kb"}));
app.use(express.static("public"));

// Routes
app.get("/",(req,res)=>{
    return res.status(200).json({message:"Welcome to the API"});
})

app.get("/health",(req,res)=>{
    res.status(200).json({message:"Server is healthy"});
})

//User router
import userRouter from "./router/user.route.js";
app.use("/api/v1/users",userRouter);

//Error handling middleware (MUST BE LAST)
import errorHandler from "./middleware/errorHandling.middleware.js";
app.use(errorHandler);

export default app;