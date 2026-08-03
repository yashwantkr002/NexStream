import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadItem } from "../utils/cloudinary.js";
import { cacheEngine } from "../utils/cacheEngine.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";

// टोकन्स जेनरेशन लेयर
const generateAccessAndRefreshTokens = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User token synchronization failed");

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req, res) => {
    const { username, email, fullName, password } = req.body;
    
    if ([username, email, fullName, password].some(field => !field?.trim())) {
        throw new ApiError(400, "All registration fields are strictly required");
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) throw new ApiError(409, "User identity with this username or email already exists");

    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    if (!avatarLocalPath) throw new ApiError(400, "Avatar element asset is required");

    const avatar = await uploadItem(avatarLocalPath);
    const coverImage = coverImageLocalPath ? await uploadItem(coverImageLocalPath) : null;

    if (!avatar) throw new ApiError(500, "Media upload layer failed to process avatar");

    const user = await User.create({
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        fullName,
        password,
        avatar: avatar.secure_url || avatar.url,
        coverImage: coverImage ? (coverImage.secure_url || coverImage.url) : "",
    });

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const cookieOptions = {
        httpOnly: true,
        secure: true, // 2026 Production Standard enforced
        sameSite: "none",
        maxAge: 24 * 60 * 60 * 1000
    };

    return res
        .status(201)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(201, { user: await User.findById(user._id).select("-password -refreshToken") }, "Account created successfully"));
});

export const login = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body;
    
    if (!email && !username) throw new ApiError(400, "Credentials lookup parameters missing");
    if (!password) throw new ApiError(400, "Password parameter missing");

    const user = await User.findOne({ $or: [{ email }, { username }] });
    if (!user) throw new ApiError(404, "User credentials unauthorized or account missing");

    const isPasswordCorrect = await user.isPasswordCorrect(password);
    if (!isPasswordCorrect) throw new ApiError(401, "Invalid user credentials");

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const cookieOptions = {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 24 * 60 * 60 * 1000
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(200, { user: await User.findById(user._id).select("-password -refreshToken"), accessToken, refreshToken }, "Session authenticated successfully"));
});

export const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, { $set: { refreshToken: "" } }, { new: true });

    const cookieOptions = { httpOnly: true, secure: true, sameSite: "none" };

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "Session terminated and cleaned successfully"));
});

export const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) throw new ApiError(400, "Missing current or target password variables");

    const user = await User.findById(req.user._id);
    if (!(await user.isPasswordCorrect(oldPassword))) throw new ApiError(401, "Authentication failed: Invalid current password");

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(new ApiResponse(200, {}, "Password modified successfully"));
});

export const resetPassword = asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) throw new ApiError(400, "Reset context missing parameters");

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) throw new ApiError(400, "Reset token state mapping expired or corrupt");

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(200).json(new ApiResponse(200, {}, "Account keys recovery updated successfully"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("-password -refreshToken");
    if (!user) throw new ApiError(404, "User account not found");

    return res.status(200).json(new ApiResponse(200, { user }, "Profile verified successfully"));
});

export const updateUserProfile = asyncHandler(async (req, res) => {
    const { fullName, username, email } = req.body;
    if (!fullName || !username || !email) throw new ApiError(400, "Profile elements parameters incomplete");

    const updateFields = { fullName, username, email };

    if (req.files?.avatar?.[0]) {
        const avatarAsset = await uploadItem(req.files.avatar[0].path);
        if (avatarAsset) updateFields.avatar = avatarAsset.secure_url;
    }

    if (req.files?.coverImage?.[0]) {
        const coverAsset = await uploadItem(req.files.coverImage[0].path);
        if (coverAsset) updateFields.coverImage = coverAsset.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, { $set: updateFields }, { new: true }).select("-password -refreshToken");
    return res.status(200).json(new ApiResponse(200, { user: updatedUser }, "Profile configuration parameters saved"));
});

export const getWatchHistory = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate({
        path: "watchHistory",
        populate: { path: "user", select: "username avatar fullName" }
    });

    return res.status(200).json(new ApiResponse(200, { videos: user.watchHistory }, "Watch timeline logs metrics fetched"));
});

export const addToWatchHistory = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
        $pull: { watchHistory: videoId }
    });

    const updatedUser = await User.findByIdAndUpdate(req.user._id, {
        $push: { watchHistory: { $each: [videoId], $position: 0 } }
    }, { new: true });

    return res.status(200).json(new ApiResponse(200, { watchHistory: updatedUser.watchHistory }, "Playback logging session context appended"));
});

export const clearWatchHistory = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, { $set: { watchHistory: [] } }, { new: true });
    return res.status(200).json(new ApiResponse(200, { videos: [] }, "Watch timeline logs context cleared successfully"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email parameters missing");

    const user = await User.findOne({ email });
    if (!user) throw new ApiError(404, "User account with this email not found"); ;

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 3600000; // 1 Hour
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${req.protocol}://${req.get("host")}/api/v1/users/reset-password?token=${rawToken}`;
    const emailResult = await sendEmail({
        to: user.email,
        subject: "NexStream Engine Reset Token Access Link",
        html: `<p>Request authorized. Click <a href="${resetUrl}">here</a> to override security keys.</p>`
    });

    if (!emailResult) {
        throw new ApiError(500, "Failed to send reset email");
    }

    return res.status(200).json(new ApiResponse(200, {}, "Recovery session metrics transmitted successfully"));
});