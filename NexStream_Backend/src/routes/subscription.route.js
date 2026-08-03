import { Router } from "express";
import {
  toggleSubscription,
  getSubscriptions,
  getSubscribers,
  getSubscribedVideos,
  checkSubscriptionStatus,
} from "../controllers/subscription.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";

const router = Router();

router.use(isAuthenticated); // सभी सब्सक्रिप्शन रूट्स के लिए कॉमन ऑथ मिडलवेयर

router.post("/toggle/:channelId", toggleSubscription);
router.get("/subscriptions", getSubscriptions);
router.get("/subscribers/:channelId", getSubscribers);
router.get("/status/:channelId", checkSubscriptionStatus);

// फीड वीडियो पर 1 मिनट का शॉर्ट कैश (Internal System Layer Opt)
router.get("/videos", cacheMiddleware(60), getSubscribedVideos);

export { router as subscriptionRouter };