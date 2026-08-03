import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Playlist } from "../models/playlist.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createPlaylist = asyncHandler(async (req, res) => {
    const { name } = req.body;
    if (!name?.trim()) throw new ApiError(400, "Playlist structure context name field empty");

    const playlist = await Playlist.create({ user: req.user._id, name });
    return res.status(201).json(new ApiResponse(201, { playlist }, "Playlist tracking folder initiated"));
});

export const addToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;
    const playlist = await Playlist.findOne({ _id: playlistId, user: req.user._id });
    
    if (!playlist) throw new ApiError(404, "Target aggregation folder context not found");
    if (playlist.videos.includes(videoId)) throw new ApiError(400, "Video asset identifier already present within track Node");

    playlist.videos.push(videoId);
    await playlist.save();

    return res.status(200).json(new ApiResponse(200, { playlist }, "Video context appended into target array node"));
});

export const removeFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;
    const playlist = await Playlist.findOne({ _id: playlistId, user: req.user._id });
    if (!playlist) throw new ApiError(404, "Target aggregation parameters reference invalid");

    playlist.videos = playlist.videos.filter(id => id.toString() !== videoId);
    await playlist.save();

    return res.status(200).json(new ApiResponse(200, { playlist }, "Element index pulled from playlist node mapping"));
});

export const getUserPlaylists = asyncHandler(async (req, res) => {
    const playlists = await Playlist.find({ user: req.user._id }).populate("videos");
    return res.status(200).json(new ApiResponse(200, { playlists }, "Owner playlists collections catalogs verified"));
});

export const editPlaylistName = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    const { name } = req.body;

    const playlist = await Playlist.findOneAndUpdate({ _id: playlistId, user: req.user._id }, { $set: { name } }, { new: true });
    if (!playlist) throw new ApiError(404, "Target mutation playlist index failed: Scope invalid");

    return res.status(200).json(new ApiResponse(200, { playlist }, "Playlist naming reference adjusted successfully"));
});

export const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    const playlist = await Playlist.findOneAndDelete({ _id: playlistId, user: req.user._id });
    if (!playlist) throw new ApiError(404, "Target collection index key mapping missing");

    return res.status(200).json(new ApiResponse(200, {}, "Playlist asset dropped from collections successfully"));
});