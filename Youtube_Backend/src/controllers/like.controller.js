import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponce.js";
import { Video } from "../models/videos.model.js";
import { Like } from "../models/like.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const likeVideo = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { videoId } = req.params;
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ success: false, message: "Video not found", data: null });
    const alreadyLiked = await Like.findOne({ user: userId, video: videoId });
    if (alreadyLiked) {
        return res.status(200).json({
            success: true,
            message: "Video already liked",
            data: {
                video,
                isLiked: true
            }
        });
    }
    await Like.create({ user: userId, video: videoId });
    video.likes += 1;
    await video.save();
    return res.status(200).json({
        success: true,
        message: "Video liked",
        data: {
            video,
            isLiked: true
        }
    });
});

export const unlikeVideo = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { videoId } = req.params;
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ success: false, message: "Video not found", data: null });
    const like = await Like.findOneAndDelete({ user: userId, video: videoId });
    if (!like) {
        return res.status(200).json({
            success: true,
            message: "Video not liked yet",
            data: {
                video,
                isLiked: false
            }
        });
    }
    video.likes = Math.max(0, video.likes - 1);
    await video.save();
    return res.status(200).json({
        success: true,
        message: "Video unliked",
        data: {
            video,
            isLiked: false
        }
    });
});

export const getVideoLikes = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const likesCount = await Like.countDocuments({ video: videoId });
    return res.status(200).json({
        success: true,
        message: "Likes fetched successfully",
        data: { likes: likesCount }
    });
});
