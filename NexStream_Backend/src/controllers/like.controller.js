import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Video } from "../models/videos.model.js";
import { Like } from "../models/like.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const likeVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const video = await Video.findById(videoId);
    if (!video) throw new ApiError(404, "Target stream reference not active");

    const alreadyLiked = await Like.findOne({ user: req.user._id, video: videoId });
    if (alreadyLiked) {
        return res.status(200).json(new ApiResponse(200, { isLiked: true }, "Video record action already marked liked"));
    }

    await Like.create({ user: req.user._id, video: videoId });
    video.likes += 1;
    await video.save({ validateBeforeSave: false });

    return res.status(200).json(new ApiResponse(200, { isLiked: true }, "Video interaction flagged liked successfully"));
});

export const unlikeVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const video = await Video.findById(videoId);
    if (!video) throw new ApiError(404, "Target stream tracking state invalid");

    const likeRecord = await Like.findOneAndDelete({ user: req.user._id, video: videoId });
    if (!likeRecord) {
        return res.status(200).json(new ApiResponse(200, { isLiked: false }, "Like metric mapping context not initiated yet"));
    }

    video.likes = Math.max(0, video.likes - 1);
    await video.save({ validateBeforeSave: false });

    return res.status(200).json(new ApiResponse(200, { isLiked: false }, "Video like state dropped successfully"));
});

export const getVideoLikes = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const likesCount = await Like.countDocuments({ video: videoId });
    return res.status(200).json(new ApiResponse(200, { likes: likesCount }, "Likes calculations metrics resolved"));
});