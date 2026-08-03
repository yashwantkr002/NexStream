import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {cacheMiddleware} from "../middlewares/cache.middleware.js";
import { 
    getChannelById,
    getChannelVideos,
    getRecommendedChannels,
    getChannelsByCategory,
    updateChannel,
    getMyChannel
} from "../controllers/channel.controller.js";

import { toggleSubscription } from "../controllers/subscription.controller.js";

const router = Router();

// Specific routes first
router.get("/me", isAuthenticated, getMyChannel);
router.get("/recommended", cacheMiddleware(120), getRecommendedChannels); // 2 min cache
router.get("/category/:category", cacheMiddleware(60), getChannelsByCategory);

// Parameterized routes last
router.get("/:channelId", getChannelById);
router.get("/:channelId/videos", cacheMiddleware(60), getChannelVideos);
router.post("/:channelId/subscribe", isAuthenticated, toggleSubscription);

router.put("/:channelId", isAuthenticated, upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
]), updateChannel);

export { router as channelRouter };