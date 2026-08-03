import { VideoProgress } from '../models/videoProgress.model.js'; 
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const saveProgress = asyncHandler(async (req, res) => {
    const { videoId, progress, duration } = req.body;
    if (!videoId || progress == null || duration == null) {
        throw new ApiError(400, "Missing structural playback tracking details inputs");
    }

    const updatedProgress = await VideoProgress.findOneAndUpdate(
        { user: req.user._id, video: videoId },
        { progress, duration, updatedAt: Date.now() },
        { upsert: true, new: true }
    );

    return res.status(200).json(new ApiResponse(200, updatedProgress, "Playback tracking state saved"));
});

export const getProgress = asyncHandler(async (req, res) => {
    const { videoId } = req.query;
    if (!videoId) throw new ApiError(400, "Reference tracking stream identifier context variable empty");

    const progressRecord = await VideoProgress.findOne({ user: req.user._id, video: videoId });
    return res.status(200).json(new ApiResponse(200, progressRecord || { progress: 0, duration: 0 }, "Playback track position metrics resolved"));
});

export const getAllProgress = asyncHandler(async (req, res) => {
    const progressTrackLog = await VideoProgress.find({ user: req.user._id });
    return res.status(200).json(new ApiResponse(200, progressTrackLog, "User aggregated playback history logs synchronized"));
});