import { Router } from "express";
import {
  subscribe,
  unsubscribe,
  getSubscriptions,
  getSubscribers,
  getSubscribedVideos,
  checkSubscriptionStatus,
  toggleSubscription,
} from "../controllers/subscription.controller.js";

import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

// Subscribe/Unsubscribe (individually)
router.post("/subscribe/:userId", isAuthenticated, subscribe);
router.post("/unsubscribe/:userId", isAuthenticated, unsubscribe);

// Toggle (subscribe/unsubscribe in one call)
router.post("/toggle/:channelId", isAuthenticated, toggleSubscription);

// Get list of subscriptions & subscribers
router.get("/subscriptions", isAuthenticated, getSubscriptions);
router.get("/subscribers/:channelId", isAuthenticated, getSubscribers);

// Get subscribed videos with pagination support
router.get("/videos", isAuthenticated, getSubscribedVideos);

// Check if current user is subscribed to a channel
router.get("/status/:channelId", isAuthenticated, checkSubscriptionStatus);

export { router as subscriptionRouter };
