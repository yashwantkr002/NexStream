import { Router } from "express";
import { addComment, deleteComment, getComments, editComment } from "../controllers/comment.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";

const router = Router();

// Public Query (With caching layer)
router.get("/:videoId", cacheMiddleware(30), getComments);

// Secure Operations Node
router.post("/:videoId", isAuthenticated, addComment);
router.delete("/:commentId", isAuthenticated, deleteComment);
router.put("/:commentId", isAuthenticated, editComment);

export { router as commentRouter };