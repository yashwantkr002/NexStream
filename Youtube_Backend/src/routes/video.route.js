import { Router } from "express";
import { uploadVideo, getVideo, getAllVideos, deleteVideo, searchVideos, getTrendingVideos, getRelatedVideos, incrementVideoViews,getLikedVideos,getChannelVideos } from "../controllers/video.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.post("/upload", isAuthenticated, upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 }
]), uploadVideo);


// Place specific routes before parameterized ones

router.get("/liked",isAuthenticated, getLikedVideos);
router.get("/:id/videos",isAuthenticated, getChannelVideos);
router.get("/search", searchVideos);
router.get("/trending", getTrendingVideos);
router.get("/:videoId/related", getRelatedVideos);
router.get("/", getAllVideos);
router.get("/:id", getVideo);
router.delete("/:id", isAuthenticated, deleteVideo);
router.patch("/:id/view", incrementVideoViews);



export { router as videoRouter };


