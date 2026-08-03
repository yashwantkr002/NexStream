import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const isAuthenticated = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.headers["authorization"]?.replace("Bearer ", "");
    
    if (!token) {
        throw new ApiError(401, "Unauthorized Request: No token detected");
    }

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        
        // Check if the user exists in the database and remove sensitive fields like password and refreshToken
        const user = await User.findById(decoded._id || decoded.id).select("-password -refreshToken");
        
        if (!user) {
            throw new ApiError(401, "Invalid Access Token: Account session not found");
        }

        req.user = user;
        next();
    } catch (err) {
        throw new ApiError(401, err?.message || "Expired or corrupted access token session");
    }
});

// 💡 Additional Middleware to authorize specific roles for certain routes
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new ApiError(403, `Permission Denied: Role unauthorized to access this node`);
        }
        next();
    };
};