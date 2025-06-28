import { Router } from "express";
import { addComment, deleteComment, getComments, editComment } from "../controllers/comment.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/:videoId", isAuthenticated, addComment);
router.delete("/:commentId", isAuthenticated, deleteComment);
router.put("/:commentId", isAuthenticated, editComment);
router.get("/:videoId", getComments);

export { router as commentRouter };
