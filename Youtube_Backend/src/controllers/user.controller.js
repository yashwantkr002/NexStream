import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponce.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadItem } from "../utils/cloudinary.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import { Video } from "../models/videos.model.js";

const generateAccessTokenandRefreshToken = async (userId) => {
  try {
    if (!userId) {
      throw new ApiError(400, "User ID is required");
    }
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return {
      accessToken,
      refreshToken,
    };
  } catch (error) {
    throw new ApiError(500, "Internal Server Error", error.message);
  }
};

const register = asyncHandler(async (req, res) => {
  const { username, email, fullName, password } = req.body;
  if ([username, email, fullName, password].some((field) => !field)) {
    throw new ApiError(400, "All fields are required");
  }
  const existingUser = await User.findOne({
    $or: [username ? { username } : {}, email ? { email } : {}],
  });
  if (existingUser) {
    throw new ApiError(409, "Username or email already exists");
  }

  const avatarLocaclPath = req.files?.avatar?.[0]?.path;
  let coverImageLocalPath;
  if (
    req.files &&
    Array.isArray(req.files.coverImage) &&
    req.files.coverImage.length > 0
  ) {
    coverImageLocalPath = req.files.coverImage[0].path;
  }

  if (!avatarLocaclPath) {
    throw new ApiError(400, "Avatar image is required");
  }
  const avatar = await uploadItem(avatarLocaclPath);
  const coverImage = await uploadItem(coverImageLocalPath);
  if (!avatar) {
    throw new ApiError(500, "Failed to upload avatar image");
  }

  const user = new User({
    username,
    email,
    fullName,
    password,
    avatar: avatar.url,
    coverImage: coverImage ? coverImage.url : "",
  });
  const savedUser = await user.save();
  if (!savedUser) {
    throw new ApiError(500, "Failed to register user");
  }
  const tokens = await generateAccessTokenandRefreshToken(savedUser._id);
  res.cookie("refreshToken", tokens.refreshToken, {
    httpOnly: true,
    // secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
  res.cookie("accessToken", tokens.accessToken, {
    httpOnly: true,
    // secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  const createdUser = await User.findById(savedUser._id).select(
    "-password -refreshToken -__v"
  );
  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user: createdUser,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;
  if (!email && !username) {
    throw new ApiError(400, "Email or username is required");
  }
  if (!password) {
    throw new ApiError(400, "Password is required");
  }
  const user = await User.findOne({
    $or: [{ email }, { username }],
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid password");
  }
  const { accessToken, refreshToken } =
    await generateAccessTokenandRefreshToken(user._id);

  const loginuser = await User.findById(user._id).select(
    "-password -refreshToken "
  );
  return res
    .status(200)
    .cookie("refreshToken", refreshToken, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    })
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
      maxAge: 15 * 60 * 1000, // 15 minutes
    })
    .json({
      success: true,
      message: "User logged in successfully",
      data: {
        user: loginuser,
        accessToken,
        refreshToken,
      },
    });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    throw new ApiError(400, "No refresh token provided");
  }
  const user = await User.findOne({ refreshToken });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  user.refreshToken = "";
  await user.save();
  res.clearCookie("refreshToken");
  res.clearCookie("accessToken");
  return res.status(200).json({
    success: true,
    message: "User logged out successfully",
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Old password and new password are required");
  }
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  const isPasswordValid = await user.isPasswordCorrect(oldPassword);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid old password");
  }
  user.password = newPassword;
  await user.save();
  return res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});



const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Token and new password are required",
    });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({
      success: false,
      message:
        "Password must be at least 8 characters long and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.",
    });
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return res.status(200).json({
    success: true,
    message: "Password reset successfully",
  });
});


const getCorrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "-password -refreshToken -__v"
  );
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: {
      user,
    },
  });
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const { fullName, username, email } = req.body;
  if (!fullName || !username || !email) {
    throw new ApiError(400, "Full name, username, and email are required");
  }
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  user.fullName = fullName;
  user.username = username;
  user.email = email;

  if (req.files?.avatar?.[0]) {
    const avatarLocalPath = req.files.avatar[0].path;
    user.avatar = (await uploadItem(avatarLocalPath)).url;
  }

  if (req.files?.coverImage?.[0]) {
    const coverImageLocalPath = req.files.coverImage[0].path;
    user.coverImage = (await uploadItem(coverImageLocalPath)).url;
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: "User profile updated successfully",
    data: {
      user: await User.findById(user._id).select(
        "-password -refreshToken -__v"
      ),
    },
  });
});

const getUserChannelProfil = asyncHandler(async (req, res) => {
  const { username } = req.params;
  if (!username) {
    throw new ApiError(400, "Username is required");
  }
  const channel = await User.aggregate([
    {
      $match: { username: username },
    },
    {
      $lookup: {
        from: "videos",
        localField: "_id",
        foreignField: "userId",
        as: "videos",
      },
    },
    {
      $project: {
        _id: 1,
        username: 1,
        fullName: 1,
        avatar: 1,
        coverImage: 1,
        videos: {
          $slice: ["$videos", 10], // Limit to 10 videos
        },
      },
    },
  ]);
  if (channel.length === 0) {
    throw new ApiError(404, "Channel not found");
  }
  return res.status(200).json({
    success: true,
    message: "Channel profile retrieved successfully",
    data: {
      channel: channel[0],
    },
  });
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = await User.findById(userId).populate({
    path: "watchHistory",
    populate: {
      path: "user",
      select: "username avatar",
    },
  });

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // Reverse to show most recent first
  const history = user.watchHistory;

  return res.status(200).json({
    success: true,
    message: "Watch history fetched successfully",
    data: { videos: history },
  });
});

const addToWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { videoId } = req.params;

  // Validate the video exists
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Remove duplicate if it already exists
  user.watchHistory = user.watchHistory.filter(
    (vidId) => vidId.toString() !== videoId
  );

  // Add to beginning
  user.watchHistory.unshift(videoId);

  await user.save();

  res.status(200).json({
    success: true,
    message: "Video added to watch history",
    data: { videoId },
  });
});


const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // Generate and hash token
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  const resetUrl = `http://localhost:5173/reset-password?token=${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: "Password Reset Request",
    html: `
      <p>You requested a password reset.</p>
      <p>Click <a href="${resetUrl}">here</a> to reset your password. This link will expire in 1 hour.</p>
    `,
  });

  return res.json(new ApiResponse(200, { message: "Password reset email sent" }));
});

const clearWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  user.watchHistory = [];
  await user.save();
  return res.status(200).json({
    success: true,
    message: "Watch history cleared successfully",
    data: { videos: [] },
  });
});

export {
  register,
  login,
  logout,
  changePassword,
  resetPassword,
  getCorrentUser,
  updateUserProfile,
  getUserChannelProfil,
  getWatchHistory,
  addToWatchHistory,
  forgotPassword,
  clearWatchHistory,
};
