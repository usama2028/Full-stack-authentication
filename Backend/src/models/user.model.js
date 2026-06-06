
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema= new mongoose.Schema({
    username:{
        type:String,
        required:[true,"Username is required"],
        trim:true,
        lowercase:true,
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        trim:true,
        lowercase:true,
        unique:true,
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength:[8,"Password must be at least 8 characters long"],
        trim:true,
    },
    userImage:{
        type:String,
    },
    refreshToken:{
        type:String,
    }},{timestamps:true}
)


userSchema.pre("save",async function(next){
    if(!this.isModified("password")){
        return;
    }
    this.password=await bcrypt.hash(this.password,10);
})


userSchema.methods.comparePassword=async function(password){
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.generateAccessToken=function(){
    return jwt.sign({
        id:this._id,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
        expiresIn:process.env.ACCESS_TOKEN_EXPIRES_IN,
    })
}

userSchema.methods.generateRefreshToken=function(){
    return jwt.sign({
        id:this._id,
        username:this.username,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
        expiresIn:process.env.REFRESH_TOKEN_EXPIRES_IN,
    })
}

const User = mongoose.model("User",userSchema);
export default User;