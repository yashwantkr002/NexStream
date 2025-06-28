import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";

export const isAuthenticated = async (req, res, next) => {
    const token = req.cookies?.accessToken || req.headers["authorization"]?.replace("Bearer ", "");
    if (!token) return res.status(401).json(new ApiError(401, "No token provided"));
    try {
        const decoded = jwt.verify(token, process.env.Access_Token);
        req.user = await User.findById(decoded.id).select("-password");
        if (!req.user) return res.status(401).json(new ApiError(401, "User not found"));
        next();
    } catch (err) {
        return res.status(401).json(new ApiError(401, "Invalid token"));
    }
};
