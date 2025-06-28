import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponce.js";
import { Playlist } from "../models/playlist.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createPlaylist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Playlist name required", data: null });
    const playlist = await Playlist.create({ user: userId, name });
    return res.status(201).json({
        success: true,
        message: "Playlist created successfully",
        data: { playlist }
    });
});

export const addToPlaylist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { playlistId, videoId } = req.params;
    const playlist = await Playlist.findOne({ _id: playlistId, user: userId });
    if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found", data: null });
    if (playlist.videos.includes(videoId)) return res.status(400).json({ success: false, message: "Video already in playlist", data: null });
    playlist.videos.push(videoId);
    await playlist.save();
    return res.status(200).json({
        success: true,
        message: "Video added to playlist",
        data: { playlist }
    });
});

export const removeFromPlaylist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { playlistId, videoId } = req.params;
    const playlist = await Playlist.findOne({ _id: playlistId, user: userId });
    if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found", data: null });
    playlist.videos = playlist.videos.filter(id => id.toString() !== videoId);
    await playlist.save();
    return res.status(200).json({
        success: true,
        message: "Video removed from playlist",
        data: { playlist }
    });
});

export const getUserPlaylists = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const playlists = await Playlist.find({ user: userId }).populate("videos");
    return res.status(200).json({
        success: true,
        message: "User playlists fetched successfully",
        data: { playlists }
    });
});

export const editPlaylistName = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { playlistId } = req.params;
    const { name } = req.body;
    const playlist = await Playlist.findOne({ _id: playlistId, user: userId });
    if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found", data: null });
    playlist.name = name;
    await playlist.save();
    return res.status(200).json({
        success: true,
        message: "Playlist name updated successfully",
        data: { playlist }
    });
});

export const deletePlaylist = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { playlistId } = req.params;
    const playlist = await Playlist.findOneAndDelete({ _id: playlistId, user: userId });
    if (!playlist) return res.status(404).json({ success: false, message: "Playlist not found", data: null });
    return res.status(200).json({
        success: true,
        message: "Playlist deleted successfully",
        data: null
    });
});
