import ApiError from "../utils/ApiError.js";
import fs from "fs";
import ApiResponse from "../utils/ApiResponse.js";
import { Video } from "../models/videos.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadItem } from "../utils/cloudinary.js";
import { getVideoDuration } from "../utils/getVideoDuration.js";
import { cacheEngine } from "../utils/cacheEngine.js";
import { Like } from "../models/like.model.js";

export const uploadVideo = asyncHandler(async (req, res) => {
  const { title, description, category, tags } = req.body;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;
  const videoLocalPath = req.files?.video?.[0]?.path;

  if (
    !title ||
    !description ||
    !category ||
    !thumbnailLocalPath ||
    !videoLocalPath
  ) {
    throw new ApiError(
      400,
      "All metadata properties and media formats are strictly required"
    );
  }

  const uploadedThumbnail = await uploadItem(thumbnailLocalPath);
  const uploadedVideo = await uploadItem(videoLocalPath);

  if (!uploadedVideo || !uploadedThumbnail) {
    throw new ApiError(
      500,
      "Cloud storage pipeline execution failed to serialize stream assets"
    );
  }

  const duration = await getVideoDuration(videoLocalPath);

  const video = await Video.create({
    title,
    description,
    category,
    tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
    thumbnail: uploadedThumbnail.secure_url || uploadedThumbnail.url,
    videoUrl: uploadedVideo.secure_url || uploadedVideo.url,
    user: req.user._id,
    duration,
  });

  // ⚡ Cache Invalidation: ग्लोबल वीडियो फीड और सर्च कैश को रीसेट करें
  await cacheEngine.delByPattern("nexstream_cache:/api/v1/videos*");

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { video },
        "Video pipeline encoding process accomplished successfully"
      )
    );
});

export const getVideo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const video = await Video.findById(id).populate(
    "user",
    "username avatar fullName"
  );
  if (!video)
    throw new ApiError(404, "Target stream catalog identifier not located");

  return res
    .status(200)
    .json(
      new ApiResponse(200, { video }, "Stream element resolved successfully")
    );
});

export const getAllVideos = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;

  const aggregateQuery = Video.aggregate([
    { $match: { isPublic: true } },
    { $sort: { createdAt: -1 } },
    {
        $lookup: {
        from: "users", // ensure this matches your MongoDB collection name
        localField: "user",
        foreignField: "_id",
        as: "user"
      }
    },
    { 
        $unwind: "$user" 
    },
  ]);

  const options = {
    page,
    limit,
    populate: { path: "user", select: "username avatar fullName" },
    customLabels: { docs: "videos" },
  };

  const result = await Video.aggregatePaginate(aggregateQuery, options);
// console.log("Result: ", result.videos[0].duration);
  return res
    .status(200)
    .json(
      new ApiResponse(200, result, "Global public video feed list generated")
    );
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const video = await Video.findById(id);

  if (!video) throw new ApiError(404, "Target streaming record not found");
  if (video.user.toString() !== req.user._id.toString())
    throw new ApiError(403, "Resource deletion scope unauthorized");

  await video.deleteOne();

  // ⚡ Cache Invalidation
  await cacheEngine.delByPattern("nexstream_cache:/api/v1/videos*");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Stream asset mapping terminated and dropped successfully"
      )
    );
});

export const searchVideos = asyncHandler(async (req, res) => {
  const { q, category } = req.query;
  const matchQuery = { isPublic: true };
  // console.log("Search query:", q, "Category:", category); // Debugging log
  if (q) matchQuery.title = { $regex: q, $options: "i" };
  if (category) matchQuery.category = category;

  const videos = await Video.find(matchQuery)
    .populate("user", "username avatar fullName")
    .limit(20);
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos },
        "Query index results set fetched successfully"
      )
    );
});

export const getTrendingVideos = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const videos = await Video.find({ isPublic: true })
    .sort({ views: -1, likes: -1 })
    .limit(limit)
    .populate("user", "username avatar fullName");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos },
        "Trending metrics catalog fetched successfully"
      )
    );
});

export const getRelatedVideos = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const currentVideo = await Video.findById(videoId);
  if (!currentVideo)
    throw new ApiError(404, "Origin reference video state context missing");

  const relatedVideos = await Video.find({
    _id: { $ne: videoId },
    category: currentVideo.category,
    isPublic: true,
  })
    .limit(10)
    .populate("user", "username avatar fullName");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos: relatedVideos },
        "Related stream references mapped successfully"
      )
    );
});

export const getChannelVideos = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const targetChannelId = id || req.user?._id;

  const videos = await Video.find({ user: targetChannelId }).sort({
    createdAt: -1,
  });
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos },
        "Channel index videos list synchronized successfully"
      )
    );
});

export const incrementVideoViews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const video = await Video.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { new: true }
  );
  if (!video)
    throw new ApiError(
      404,
      "Stream watch event targeting missing key reference"
    );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { video },
        "Playback tracking reference views incremented successfully"
      )
    );
});

export const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const likes = await Like.find({ user: userId }).populate({
    path: "video",
    populate: {
      path: "user",
      select: "username avatar fullName",
    },
  });

  const likedVideos = likes
    .map((like) => like.video)
    .filter((video) => video !== null);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos: likedVideos },
        "Liked videos fetched successfully"
      )
    );
});

export const getVideosByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;
  // Validate input
  if (!category) throw new ApiError(400, "Category parameter is required");

  const safePage = Math.max(page, 1);
  const safeLimit = Math.min(Math.max(limit, 1), 50); // enforce sane max limit
  const safeSkip = (safePage - 1) * safeLimit;

  // Escape category for regex to avoid accidental regex injection
  const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");
  const categoryRegex = { $regex: `^${escapeRegExp(category)}$`, $options: "i" };

  const videos = await Video.find({ category: categoryRegex, isPublic: true })
    .sort({ createdAt: -1 })
    .skip(safeSkip)
    .limit(safeLimit)
    .populate("user", "username avatar fullName")
    .lean();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { videos },
        "Videos by category fetched successfully"
      )
    );
});

