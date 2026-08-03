import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Comment } from "../models/comment.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { cacheEngine } from "../utils/cacheEngine.js";

export const addComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { text } = req.body;
    
    if (!text?.trim()) throw new ApiError(400, "Comment context content parameter empty");

    let comment = await Comment.create({ user: req.user._id, video: videoId, text });
    comment = await comment.populate("user", "_id fullName username avatar");

    // ⚡ Invalidate comments list cache for this video
    await cacheEngine.del(`nexstream_cache:/api/v1/comments/${videoId}`);

    return res.status(201).json(new ApiResponse(201, { comment }, "Comment thread element added successfully"));
});

export const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    
    if (!comment) throw new ApiError(404, "Target comment entity context not found");
    if (comment.user.toString() !== req.user._id.toString()) throw new ApiError(403, "Action scope unauthorized on target node");

    const videoId = comment.video;
    await comment.deleteOne();

    // ⚡ Invalidate comments list cache
    await cacheEngine.del(`nexstream_cache:/api/v1/comments/${videoId}`);

    return res.status(200).json(new ApiResponse(200, {}, "Comment element dropped from track history successfully"));
});

export const getComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const comments = await Comment.find({ video: videoId }).populate("user", "username fullName avatar").sort({ createdAt: -1 });
    
    return res.status(200).json(new ApiResponse(200, { comments }, "Video thread comments context fetched"));
});

export const editComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { text } = req.body;

    const comment = await Comment.findById(commentId);
    if (!comment) throw new ApiError(404, "Comment entity matching parameters missing");
    if (comment.user.toString() !== req.user._id.toString()) throw new ApiError(403, "Resource context mutation scope denied");

    comment.text = text;
    await comment.save();

    // ⚡ Invalidate cache
    await cacheEngine.del(`nexstream_cache:/api/v1/comments/${comment.video}`);

    return res.status(200).json(new ApiResponse(200, { comment }, "Comment modified successfully"));
});