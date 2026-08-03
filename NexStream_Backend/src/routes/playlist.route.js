import { Router } from "express";
import { createPlaylist, addToPlaylist, removeFromPlaylist, getUserPlaylists, editPlaylistName, deletePlaylist } from "../controllers/playlist.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(isAuthenticated); // Global route isolation

router.route("/")
      .post(createPlaylist)
      .get(getUserPlaylists);

router.route("/:playlistId")
      .put(editPlaylistName)
      .delete(deletePlaylist);

router.post("/:playlistId/add/:videoId", addToPlaylist);
router.post("/:playlistId/remove/:videoId", removeFromPlaylist);

export { router as playlistRouter };