
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const isAuthenticated = asyncHandler(async (req, res, next) => {
  const authorization = req.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  const token = bearerToken || req.cookies?.accessToken;

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new ApiError(500, "Authentication configuration unavailable");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret);
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !decoded._id ||
    !Number.isInteger(decoded.tokenVersion)
  ) {
    throw new ApiError(401, "Invalid access token payload");
  }

  // Database failures are intentionally not converted into 401 errors.
  const user = await User.findById(decoded._id).select(
    "-password -refreshToken -passwordResetToken -passwordResetExpires"
  );

  if (!user) {
    throw new ApiError(401, "Account session is no longer valid");
  }

  if (decoded.tokenVersion !== (user.tokenVersion ?? 0)) {
    throw new ApiError(401, "Session has been revoked. Please log in again.");
  }

  req.user = user;

  return next();
});

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, "Permission denied");
    }

    return next();
  };
};
