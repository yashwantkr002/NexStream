import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { Video } from "../models/videos.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { uploadItem } from "../utils/cloudinary.js";

export const getChannelById = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const channel = await User.findById(channelId).select("-password -refreshToken -tokenVersion");
    if (!channel) throw new ApiError(404, "Target channel identity context missing");

    return res.status(200).json(new ApiResponse(200, channel, "Channel profile details compiled successfully"));
});

export const getChannelVideos = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const videos = await Video.find({ user: channelId, isPublic: true }).sort({ createdAt: -1 });
    return res.status(200).json(new ApiResponse(200, videos, "Channel public videos inventory sync resolved"));
});

export const getRecommendedChannels = asyncHandler(async (req, res) => {
    const recommendedChannels = await User.aggregate([
        { $sample: { size: 5 } },
        { $project: { password: 0, refreshToken: 0, tokenVersion: 0, __v: 0 } }
    ]);
    return res.status(200).json(new ApiResponse(200, recommendedChannels, "Discovered channels metrics compiled"));
});

export const getChannelsByCategory = asyncHandler(async (req, res) => {
    const { category } = req.params;
    const channels = await User.find({ preferredCategory: category }).select("-password -refreshToken -tokenVersion");
    return res.status(200).json(new ApiResponse(200, channels, "Category localized streams index compiled"));
});

export const updateChannel = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const { fullName, email } = req.body;

    if (req.user._id.toString() !== channelId) throw new ApiError(403, "Channel modifications context out of scope");

    const updateFields = {};
    if (fullName) updateFields.fullName = fullName;
    if (email) updateFields.email = email;

    if (req.files?.avatar?.[0]?.path) {
        const avatarAsset = await uploadItem(req.files.avatar[0].path);
        if (avatarAsset) updateFields.avatar = avatarAsset.secure_url;
    }

    if (req.files?.coverImage?.[0]?.path) {
        const coverAsset = await uploadItem(req.files.coverImage[0].path);
        if (coverAsset) updateFields.coverImage = coverAsset.secure_url;
    }

    const updatedChannel = await User.findByIdAndUpdate(channelId, { $set: updateFields }, { new: true }).select("-password -refreshToken -tokenVersion");
    return res.status(200).json(new ApiResponse(200, updatedChannel, "Channel configuration metadata committed"));
});

export const getMyChannel = asyncHandler(async (req, res) => {
    const channel = await User.findById(req.user._id).select("-password -refreshToken -tokenVersion");
    return res.status(200).json(new ApiResponse(200, channel, "Owner channel credentials context resolved"));
});