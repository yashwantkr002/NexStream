import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadItem, deleteFromCloudinary } from "../utils/cloudinary.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
import { getNewPasswordValidationError } from "../utils/password.validation.js";
import bcrypt from "bcrypt";
import { waitUntil } from "@vercel/functions";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const isVercelEnvironment =
  process.env.VERCEL === "1" || process.env.VERCEL === "true";

const scheduleBackgroundTask = (task) => {
  const taskPromise = Promise.resolve()
    .then(task)
    .catch((error) => {
      console.error(
        "Password reset background task failed:",
        error?.message || "Unknown error"
      );
    });

  if (isVercelEnvironment) {
    waitUntil(taskPromise);
  }
};

const sendPasswordResetEmail = async (email) => {
  const user = await User.findOne({ email }).select("_id email");

  if (!user) {
    return;
  }

  const frontendUrl = new URL(
    "/reset-password",
    process.env.FRONTEND_URL || "http://localhost:5173"
  );

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  const updateResult = await User.updateOne(
    { _id: user._id },
    {
      $set: {
        passwordResetToken: hashedToken,
        passwordResetExpires: expiresAt,
      },
    }
  );

  if (updateResult.matchedCount !== 1) {
    return;
  }

  frontendUrl.searchParams.set("token", rawToken);
  const resetUrl = frontendUrl.toString();

  const emailResult = await sendEmail({
    to: user.email,
    subject: "NexStream Password Reset",
    html: `
      <p>We received a request to reset your NexStream password.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in one hour. If you did not request this,
      you can ignore this email.</p>
    `,
    text: [
      "We received a request to reset your NexStream password.",
      "",
      `Reset your password: ${resetUrl}`,
      "",
      "This link expires in one hour.",
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
  });

  if (!emailResult) {
    await User.updateOne(
      {
        _id: user._id,
        passwordResetToken: hashedToken,
      },
      {
        $unset: {
          passwordResetToken: 1,
          passwordResetExpires: 1,
        },
      }
    );

    console.error("Password reset email delivery failed.");
  }
};


const durationToMs = (duration, fallbackMs) => {
  if (typeof duration === "number" && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const match = String(duration || "")
    .trim()
    .match(/^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w)?$/i);

  if (!match) return fallbackMs;

  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };

  const unit = (match[2] || "ms").toLowerCase();

  return Math.max(1, Math.floor(Number(match[1]) * multipliers[unit]));
};

const getBaseCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
};

const getAccessCookieOptions = () => ({
  ...getBaseCookieOptions(),
  maxAge: durationToMs(
    process.env.ACCESS_TOKEN_EXPIRY || "1d",
    24 * 60 * 60 * 1000
  ),
});

const getRefreshCookieOptions = () => ({
  ...getBaseCookieOptions(),
  maxAge: durationToMs(
    process.env.REFRESH_TOKEN_EXPIRY || "10d",
    10 * 24 * 60 * 60 * 1000
  ),
});

const clearAuthCookies = (res) => {
  const options = getBaseCookieOptions();

  res.clearCookie("accessToken", options);
  res.clearCookie("refreshToken", options);

  return res;
};

const generateAccessAndRefreshTokens = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  user.tokenVersion = user.tokenVersion ?? 0;

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  // Never persist the raw refresh token.
  user.refreshToken = hashToken(refreshToken);

  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req, res) => {
  const { username, email, fullName, password } = req.body ?? {};

  if (
    [username, email, fullName, password].some(
      (field) => typeof field !== "string" || !field.trim()
    )
  ) {
    throw new ApiError(400, "All registration fields are required");
  }

  const passwordValidationError = getNewPasswordValidationError(password);

  if (passwordValidationError) {
    throw new ApiError(400, passwordValidationError);
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedFullName = fullName.trim();

  const existingUser = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
  });

  if (existingUser) {
    throw new ApiError(409, "Username or email is already registered");
  }

  const avatarLocalPath = req.files?.avatar?.[0]?.path;
  const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar image is required");
  }

  const avatar = await uploadItem(avatarLocalPath);
  const coverImage = coverImageLocalPath
    ? await uploadItem(coverImageLocalPath)
    : null;

  if (!avatar?.secure_url && !avatar?.url) {
    throw new ApiError(500, "Avatar upload failed");
  }

  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    fullName: normalizedFullName,
    password,
    avatar: avatar.secure_url || avatar.url,
    coverImage: coverImage ? coverImage.secure_url || coverImage.url : "",
  });

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  const safeUser = await User.findById(user._id).select(
    "-password -refreshToken -passwordResetToken -passwordResetExpires -tokenVersion"
  );

  return res
    .status(201)
    .cookie("accessToken", accessToken, getAccessCookieOptions())
    .cookie("refreshToken", refreshToken, getRefreshCookieOptions())
    .json(
      new ApiResponse(
        201,
        { user: safeUser, accessToken },
        "Account created successfully"
      )
    );
});

export const login = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body ?? {};

  const conditions = [];

  if (typeof email === "string" && email.trim()) {
    conditions.push({ email: email.trim().toLowerCase() });
  }

  if (typeof username === "string" && username.trim()) {
    conditions.push({ username: username.trim().toLowerCase() });
  }

  if (conditions.length === 0 || typeof password !== "string" || !password) {
    throw new ApiError(400, "Valid login credentials are required");
  }

  const user = await User.findOne({ $or: conditions });

  // Same response for unknown account and incorrect password.
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email, username, or password");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  const safeUser = await User.findById(user._id).select(
    "-password -refreshToken -passwordResetToken -passwordResetExpires -tokenVersion"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, getAccessCookieOptions())
    .cookie("refreshToken", refreshToken, getRefreshCookieOptions())
    .json(
      new ApiResponse(200, { user: safeUser, accessToken }, "Login successful")
    );
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const presentedToken = req.cookies?.refreshToken;

  if (typeof presentedToken !== "string" || !presentedToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  const secret = process.env.REFRESH_TOKEN_SECRET;

  if (!secret) {
    throw new ApiError(500, "Refresh token configuration unavailable");
  }

  let decoded;

  try {
    decoded = jwt.verify(presentedToken, secret);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !decoded._id ||
    !Number.isInteger(decoded.tokenVersion)
  ) {
    throw new ApiError(401, "Invalid refresh token payload");
  }

  const user = await User.findById(decoded._id);

  if (!user) {
    throw new ApiError(401, "Refresh session is no longer valid");
  }

  const currentVersion = user.tokenVersion ?? 0;

  if (decoded.tokenVersion !== currentVersion) {
    throw new ApiError(401, "Refresh session has been revoked");
  }

  const oldTokenHash = hashToken(presentedToken);
  const newRefreshToken = user.generateRefreshToken();
  const newAccessToken = user.generateAccessToken();
  const newTokenHash = hashToken(newRefreshToken);

  // Atomic compare-and-rotate: only one request can consume this token.
  const rotationResult = await User.updateOne(
    {
      _id: user._id,
      refreshToken: oldTokenHash,
      $or: [
        { tokenVersion: currentVersion },
        { tokenVersion: { $exists: false } },
      ],
    },
    {
      $set: {
        refreshToken: newTokenHash,
        tokenVersion: currentVersion,
      },
    }
  );

  if (rotationResult.modifiedCount !== 1) {
    throw new ApiError(401, "Refresh token has already been used or revoked");
  }

  return res
    .status(200)
    .cookie("accessToken", newAccessToken, getAccessCookieOptions())
    .cookie("refreshToken", newRefreshToken, getRefreshCookieOptions())
    .json(
      new ApiResponse(
        200,
        { accessToken: newAccessToken },
        "Session refreshed successfully"
      )
    );
});

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $set: { refreshToken: "" },
    $inc: { tokenVersion: 1 },
  });

  return clearAuthCookies(res)
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body ?? {};

  if (
    typeof oldPassword !== "string" ||
    !oldPassword ||
    typeof newPassword !== "string" ||
    !newPassword
  ) {
    throw new ApiError(400, "Current and new passwords are required");
  }

  const passwordValidationError = getNewPasswordValidationError(newPassword);

  if (passwordValidationError) {
    throw new ApiError(400, passwordValidationError);
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = newPassword;
  user.refreshToken = "";
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  return clearAuthCookies(res)
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed. Please log in again."));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body ?? {};

  if (
    typeof token !== "string" ||
    !token ||
    typeof newPassword !== "string" ||
    !newPassword
  ) {
    throw new ApiError(400, "Reset token and new password are required");
  }

  const passwordValidationError = getNewPasswordValidationError(newPassword);

  if (passwordValidationError) {
    throw new ApiError(400, passwordValidationError);
  }

  const hashedToken = hashToken(token);

  // Initial lookup avoids expensive hashing for invalid tokens.
  const resetCandidate = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select("_id");

  if (!resetCandidate) {
    throw new ApiError(400, "Invalid or expired password reset token");
  }

  // findOneAndUpdate/updateOne does not execute the pre-save hook.
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Atomically consume the token and update the password.
  const updateResult = await User.updateOne(
    {
      _id: resetCandidate._id,
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    },
    {
      $set: {
        password: hashedPassword,
        refreshToken: "",
      },
      $unset: {
        passwordResetToken: 1,
        passwordResetExpires: 1,
      },
      $inc: {
        tokenVersion: 1,
      },
    }
  );

  // Another request may already have consumed this token.
  if (updateResult.matchedCount !== 1) {
    throw new ApiError(400, "Invalid or expired password reset token");
  }

  return clearAuthCookies(res)
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const genericMessage =
    "If an account exists for that email, a password reset link will be sent.";

  scheduleBackgroundTask(() => sendPasswordResetEmail(email));

  return res
    .status(200)
    .json(new ApiResponse(200, {}, genericMessage));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "-password -refreshToken -passwordResetToken -passwordResetExpires -tokenVersion"
  );

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "Profile fetched successfully"));
});

export const updateUserProfile = asyncHandler(async (req, res) => {
  const { fullName, username, email } = req.body ?? {};

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    typeof username !== "string" ||
    !username.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    throw new ApiError(400, "Name, username, and email are required");
  }

  const updateFields = {
    fullName: fullName.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
  };

  let avatarAsset = null;
  let coverAsset = null;

  const existingUser = await User.findOne({
    _id: { $ne: req.user._id },
    $or: [
      { username: updateFields.username },
      { email: updateFields.email },
    ],
  }).select("_id");

  if (existingUser) {
    throw new ApiError(409, "Username or email is already in use");
  }

  if (req.files?.avatar?.[0]) {
      avatarAsset = await uploadItem(req.files.avatar[0].path);

    if (!avatarAsset?.secure_url && !avatarAsset?.url) {
      throw new ApiError(500, "Avatar upload failed");
    }

    updateFields.avatar = avatarAsset.secure_url || avatarAsset.url;
  }

  if (req.files?.coverImage?.[0]) {
      coverAsset = await uploadItem(req.files.coverImage[0].path);

    if (!coverAsset?.secure_url && !coverAsset?.url) {
      throw new ApiError(500, "Cover image upload failed");
    }

    updateFields.coverImage = coverAsset.secure_url || coverAsset.url;
  }

  let updatedUser;

  try {
    updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select(
      "-password -refreshToken -passwordResetToken -passwordResetExpires -tokenVersion"
    );
  } catch (error) {
    // Remove newly uploaded assets if the database update fails.
    await Promise.all([
      avatarAsset?.public_id
        ? deleteFromCloudinary(avatarAsset.public_id)
        : Promise.resolve(),
      coverAsset?.public_id
        ? deleteFromCloudinary(coverAsset.public_id)
        : Promise.resolve(),
    ]);

    if (error?.code === 11000) {
      const duplicateField =
        Object.keys(error.keyPattern ?? {})[0] ||
        Object.keys(error.keyValue ?? {})[0];

      const message =
        duplicateField === "username"
          ? "Username is already in use"
          : duplicateField === "email"
            ? "Email is already in use"
            : "Username or email is already in use";

      throw new ApiError(409, message);
    }

    throw error;
  }

  if (!updatedUser) {
    throw new ApiError(404, "User account not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: updatedUser },
        "Profile updated successfully"
      )
    );
});

export const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "watchHistory",
    populate: {
      path: "user",
      select: "username avatar fullName",
    },
  });

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos: user.watchHistory },
        "Watch history fetched"
      )
    );
});

export const addToWatchHistory = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { watchHistory: videoId },
  });

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      $push: {
        watchHistory: {
          $each: [videoId],
          $position: 0,
        },
      },
    },
    { new: true }
  );

  if (!updatedUser) {
    throw new ApiError(404, "User account not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { watchHistory: updatedUser.watchHistory },
        "Watch history updated"
      )
    );
});

export const clearWatchHistory = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $set: { watchHistory: [] },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { videos: [] }, "Watch history cleared"));
});
