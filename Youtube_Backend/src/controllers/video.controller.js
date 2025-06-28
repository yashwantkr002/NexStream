import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponce.js";
import { Video } from "../models/videos.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadItem } from "../utils/cloudinary.js";
import { getVideoDuration } from "../utils/getVideoDuration.js";
import ffmpeg from "fluent-ffmpeg";
import { Like } from "../models/like.model.js";
import {User } from "../models/user.model.js";

export const uploadVideo = asyncHandler(async (req, res) => {
    const { title, description, category, tags } = req.body;
    const thumbnail = req.files?.thumbnail?.[0]?.path;
    const videoUrl = req.files?.video?.[0]?.path;
    if (!title || !description || !category || !thumbnail || !videoUrl) {
        return res.status(400).json(new ApiError(400, "All fields are required"));
    }
    const uploadedThumbnail = await uploadItem(thumbnail);
    const uploadedVideo = await uploadItem(videoUrl);
    // Get video duration in seconds
    let duration = 0;
    try {
        duration = await getVideoDuration(videoUrl);
    } catch (err) {
        duration = 0;
    }
    const video = new Video({
        title,
        description,
        category,
        tags: tags ? tags.split(",") : [],
        thumbnail: uploadedThumbnail.secure_url,
        videoUrl: uploadedVideo.secure_url,
        user: req.user._id,
        duration
    });
    const savedVideo = await video.save();
    if (!savedVideo) {
        return res.status(500).json(new ApiError(500, "Failed to save video"));
    }
    return res.status(201).json({
        success: true,
        message: "Video uploaded successfully",
        data: {
            video: savedVideo,
        }
    });
});

export const getVideo = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const video = await Video.findById(id).populate("user", "username avatar");
    if (!video) return res.status(404).json({ success: false, message: "Video not found", data: null });
    return res.status(200).json({
        success: true,
        message: "Video fetched successfully",
        data: { video }
    });
});

export const getAllVideos = asyncHandler(async (req, res) => {
    const videos = await Video.find().populate('user', 'username avatar').sort({ createdAt: -1 }) ;
    if (!videos || videos.length === 0) {
        return res.status(404).json({ success: false, message: "No videos found", data: null });
    }
    return res.status(200).json({
        success: true,
        message: "Videos retrieved successfully",
        data: { videos }
    });
});

export const deleteVideo = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const video = await Video.findById(id);
    if (!video) return res.status(404).json({ success: false, message: "Video not found", data: null });
    if (video.user.toString() !== req.user._id.toString()) {
        return res.status(403).json(new ApiError(403, "Not authorized"));
    }
    await video.deleteOne();
    return res.status(200).json({
        success: true,
        message: "Video deleted successfully",
    });
});

export const searchVideos = asyncHandler(async (req, res) => {
    const { q, category, tags, page = 1, limit = 10 } = req.query;
    const query = {};
    if (q) query.title = { $regex: q, $options: "i" };
    if (category) query.category = category;
    if (tags) query.tags = { $in: tags.split(",") };
    const videos = await Video.find(query)
        .populate("user", "username avatar")
        .skip((page - 1) * limit)
        .limit(Number(limit));
    return res.status(200).json({
        success: true,
        message: "Videos fetched successfully",
        data: { videos }
    });
});

export const getTrendingVideos = asyncHandler(async (req, res) => {
    const { limit = 10 } = req.query;
    const videos = await Video.find()
        .sort({ views: -1, likes: -1 })
        .limit(Number(limit))
        .populate("user", "username avatar");
    return res.status(200).json({
        success: true,
        message: "Trending videos fetched successfully",
        data: { videos }
    });
});

export const getRelatedVideos = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const currentVideo = await Video.findById(videoId);
    if (!currentVideo) {
        return res.status(404).json({ success: false, message: "Video not found", data: null });
    }
    const relatedVideos = await Video.find({
        _id: { $ne: videoId },
        category: currentVideo.category,
        isPublic: true
    })
    .limit(10)
    .populate("user", "username avatar");
    return res.status(200).json({
        success: true,
        message: "Related videos fetched successfully",
        data: { videos: relatedVideos }
    });
});

export const getChannelVideos = asyncHandler(async (req, res) => {
    const  channelId  = req.user._id;
    if (!channelId) {
        return res.status(400).json({ success: false, message: "Channel ID is missing", data: null });
    }

    const videos = await Video.find({ user: channelId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, message: "Channel videos fetched successfully", data: videos });
});

// Increment video views
export const incrementVideoViews = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const video = await Video.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true }
    );
    if (!video) {
        return res.status(404).json({ success: false, message: "Video not found", data: null });
    }
    return res.status(200).json({
        success: true,
        message: "View count incremented",
        data: { video }
    });
});

// Get all videos liked by the current user
export const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Find all likes by the current user and populate video info
  const likes = await Like.find({ user: userId }).populate({
    path: "video",
    populate: {
      path: "user",
      select: "username avatar"
    }
  });

  // Extract only the video data from the likes
  const likedVideos = likes
    .map(like => like.video)
    .filter(video => video !== null); // in case video was deleted

  return res.status(200).json({
    success: true,
    message: "Liked videos fetched successfully",
    data: { videos: likedVideos }
  });
});

// Get all watched videos for the current user



