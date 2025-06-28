import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { Video } from "../models/videos.model.js";
import { Subscription } from "../models/subscription.model.js";
import { uploadItem } from "../utils/cloudinary.js";

const getChannelById = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!channelId) {
        return res.status(400).json({ success: false, message: "Channel ID is missing", data: null });
    }

    const channel = await User.findById(channelId).select("-password -refreshToken");

    if (!channel) {
        return res.status(404).json({ success: false, message: "Channel not found", data: null });
    }

    return res.status(200).json({ success: true, message: "Channel fetched successfully", data: channel });
});

const getChannelVideos = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!channelId) {
        return res.status(400).json({ success: false, message: "Channel ID is missing", data: null });
    }

    const videos = await Video.find({ user: channelId });

    return res.status(200).json({ success: true, message: "Channel videos fetched successfully", data: videos });
});

const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!channelId) {
        return res.status(400).json({ success: false, message: "Channel ID is missing", data: null });
    }

    const existingSubscription = await Subscription.findOne({
        subscriber: req.user?._id,
        channel: channelId,
    });

    if (existingSubscription) {
        await Subscription.findByIdAndDelete(existingSubscription._id);
        return res.status(200).json({ success: true, message: "Unsubscribed successfully", data: null });
    } else {
        const subscription = await Subscription.create({
            subscriber: req.user?._id,
            channel: channelId,
        });
        return res.status(200).json({ success: true, message: "Subscribed successfully", data: subscription });
    }
});

const getRecommendedChannels = asyncHandler(async (req, res) => {
    // This is a placeholder. Implement actual recommendation logic here.
    // For now, returning a few random channels.
    const recommendedChannels = await User.aggregate([
        { $sample: { size: 5 } },
        { $project: { password: 0, refreshToken: 0 } }
    ]);

    return res.status(200).json({ success: true, message: "Recommended channels fetched successfully", data: recommendedChannels });
});

const getChannelsByCategory = asyncHandler(async (req, res) => {
    const { category } = req.params;

    if (!category) {
        return res.status(400).json({ success: false, message: "Category is missing", data: null });
    }

    // This is a placeholder. Implement actual category-based channel fetching.
    // Assuming 'category' might be a tag or a field in the User model.
    const channels = await User.find({ tags: category }).select("-password -refreshToken");

    return res.status(200).json({ success: true, message: `Channels in category ${category} fetched successfully`, data: channels });
});

const updateChannel = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const { fullName, email } = req.body;

    if (!channelId) {
        return res.status(400).json({ success: false, message: "Channel ID is missing", data: null });
    }

    if (!fullName && !email) {
        return res.status(400).json({ success: false, message: "Nothing to update", data: null });
    }

    const updateFields = {};
    if (fullName) updateFields.fullName = fullName;
    if (email) updateFields.email = email;

    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    if (avatarLocalPath) {
        const avatar = await uploadItem(avatarLocalPath);
        if (avatar) updateFields.avatar = avatar.url;
    }

    if (coverImageLocalPath) {
        const coverImage = await uploadItem(coverImageLocalPath);
        if (coverImage) updateFields.coverImage = coverImage.url;
    }

    const updatedChannel = await User.findByIdAndUpdate(
        channelId,
        { $set: updateFields },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(200).json({ success: true, message: "Channel updated successfully", data: updatedChannel });
});

const getMyChannel = asyncHandler(async (req, res) => {
    const channel = await User.findById(req.user?._id).select("-password -refreshToken");

    if (!channel) {
        return res.status(404).json({ success: false, message: "User channel not found", data: null });
    }

    return res.status(200).json({ success: true, message: "My channel fetched successfully", data: channel });
});

export {
    getChannelById,
    getChannelVideos,
    toggleSubscription,
    getRecommendedChannels,
    getChannelsByCategory,
    updateChannel,
    getMyChannel
};