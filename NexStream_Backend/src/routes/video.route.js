import { Router } from "express";
import { 
    uploadVideo, getVideo, getAllVideos, deleteVideo, 
    searchVideos, getTrendingVideos, getRelatedVideos, 
    incrementVideoViews, getLikedVideos, getChannelVideos,getVideosByCategory
} from "../controllers/video.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";

const router = Router();

// Public & Static Context Filters First (With Cache)
router.get("/", cacheMiddleware(60), getAllVideos); // 1 min feed cache
router.get("/trending", cacheMiddleware(300), getTrendingVideos); // 5 min heavy cache
router.get("/search", cacheMiddleware(30), searchVideos);
router.get("/category/:category", cacheMiddleware(60), getVideosByCategory);

// Protected Auth Specific Actions
router.post("/upload", isAuthenticated, upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 }
]), uploadVideo);

router.get("/liked", isAuthenticated, getLikedVideos);
router.get("/channel/me", isAuthenticated, getChannelVideos);

// Dynamic Parameters Node Identifiers Last
router.get("/:id", getVideo);
router.delete("/:id", isAuthenticated, deleteVideo);
router.patch("/:id/view", incrementVideoViews); // Never cache tracking routes!
router.get("/:videoId/related", cacheMiddleware(120), getRelatedVideos);

export { router as videoRouter };