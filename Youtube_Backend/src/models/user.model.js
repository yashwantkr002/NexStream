import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const userSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true,
        index:true,
        lowercase:true,
    },
    username:{
        type:String,
        required:true,
        unique:true,
    },
    fullName:{
        type:String,
        required:true,
    },
    password:{
        type:String,
        required:true,
    },
    avatar:{
        type:String,
        default:"https://res.cloudinary.com/dz1qj3x8h/image/upload/v1706268850/avatars/avatar-1.png",
    },
    coverImage:{
        type:String,
        default:"https://res.cloudinary.com/dz1qj3x8h/image/upload/v1706268850/avatars/avatar-1.png",
    },
    watchHistory:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Video",
    }],
    refreshToken:{
        type:String,
        default:"",
    },
    passwordResetToken: {
        type: String,
    },
    passwordResetExpires: {
        type: Date,
    },
},{
    timestamps:true,
});
userSchema.pre("save",async function(next){
    if(!this.isModified("password")) return next();
    // Hash the password before saving
    this.password=await bcrypt.hash(this.password,10);
    next();
});
userSchema.methods.isPasswordCorrect=async function(password){
    return await bcrypt.compare(password,this.password);
};
userSchema.methods.generateAccessToken=function(){
    const token=jwt.sign(
        {
            id:this._id,
            email:this.email,
            username:this.username,
            fullName:this.fullName,
        },
        process.env.Access_Token,
        {expiresIn:process.env.Access_Token_Expiry|| "1d"});
    return token;
};
userSchema.methods.generateRefreshToken=function(){
    const token=jwt.sign(
        {
            id:this._id,
        },
        process.env.Refresh_Token,
        {expiresIn:process.env.Refresh_Token_Expiry|| "7d"});
    return token;
};
export const User=mongoose.model("User",userSchema);