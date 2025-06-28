import { Router } from "express";
import { createPlaylist, addToPlaylist, removeFromPlaylist, getUserPlaylists, editPlaylistName, deletePlaylist } from "../controllers/playlist.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", isAuthenticated, createPlaylist);
router.post("/:playlistId/add/:videoId", isAuthenticated, addToPlaylist);
router.post("/:playlistId/remove/:videoId", isAuthenticated, removeFromPlaylist);
router.get("/", isAuthenticated, getUserPlaylists);
router.put("/:playlistId", isAuthenticated, editPlaylistName);
router.delete("/:playlistId", isAuthenticated, deletePlaylist);

export { router as playlistRouter };
