import { Router } from "express";
import { likeVideo, unlikeVideo, getVideoLikes } from "../controllers/like.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/likes/:videoId", getVideoLikes);

router.post("/like/:videoId", isAuthenticated, likeVideo);
router.post("/dislike/:videoId", isAuthenticated, unlikeVideo);

export { router as likeRouter };