import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";
// मान लें कि ये कंट्रोलर फंक्शन्स आपके कंट्रोल्ड लॉजिक में होंगे
import { createTweet, getUserTweets, deleteTweet } from "../controllers/tweet.controller.js";

const router = Router();

router.get("/user/:username", cacheMiddleware(60), getUserTweets);

router.post("/", isAuthenticated, createTweet);
router.delete("/:tweetId", isAuthenticated, deleteTweet);

export { router as tweetRouter };