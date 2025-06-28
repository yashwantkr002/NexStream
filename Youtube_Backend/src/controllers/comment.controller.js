import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponce.js";
import { Comment } from "../models/comment.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const addComment = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { videoId } = req.params;
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: "Comment text required", data: null });
    let comment = await Comment.create({ user: userId, video: videoId, text });
    comment = await comment.populate("user", "_id fullName avatar"); // Populate user info for immediate frontend display
    return res.status(201).json({
        success: true,
        message: "Comment added successfully",
        data: { comment }
    });
});

export const deleteComment = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found", data: null });
    if (comment.user.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: "Not authorized", data: null });
    }
    await comment.deleteOne();
    return res.status(200).json({
        success: true,
        message: "Comment deleted successfully",
        data: null
    });
});

export const getComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const comments = await Comment.find({ video: videoId }).populate("user", "username avatar").sort({ createdAt: -1 });
    return res.status(200).json({
        success: true,
        message: "Comments fetched successfully",
        data: { comments }
    });
});

export const editComment = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { commentId } = req.params;
    const { text } = req.body;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found", data: null });
    if (comment.user.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: "Not authorized", data: null });
    }
    comment.text = text;
    await comment.save();
    return res.status(200).json({
        success: true,
        message: "Comment updated successfully",
        data: { comment }
    });
});
