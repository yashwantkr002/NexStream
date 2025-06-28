import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { 
    getChannelById,
    getChannelVideos,
    toggleSubscription,
    getRecommendedChannels,
    getChannelsByCategory,
    updateChannel,
    getMyChannel
} from "../controllers/channel.controller.js";

const router = Router();

router.get("/:channelId", getChannelById);
router.get("/:channelId/videos", getChannelVideos);
router.post("/:channelId/subscribe", isAuthenticated, toggleSubscription);
router.get("/recommended", getRecommendedChannels);
router.get("/category/:category", getChannelsByCategory);
router.put("/:channelId", isAuthenticated, upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
]), updateChannel);
router.get("/me", isAuthenticated, getMyChannel);

export { router as channelRouter };