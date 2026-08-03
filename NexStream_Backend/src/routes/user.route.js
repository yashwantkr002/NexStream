import { Router } from "express";
import { 
    register, login, getWatchHistory, addToWatchHistory, 
    forgotPassword, logout,getCurrentUser, updateUserProfile, 
    resetPassword, changePassword, clearWatchHistory,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

// Auth Endpoints
router.post("/register", upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
]), register);

router.post("/login", upload.none(), login); // Handled parsing parameters natively safely
router.post("/logout", isAuthenticated, logout);

// Profile Management
router.get("/current-user", isAuthenticated, getCurrentUser);
router.patch("/update-profile", isAuthenticated, updateUserProfile);
router.post("/change-password", isAuthenticated, changePassword);

// Security Reset Actions
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// History Track Nodes
router.route("/history")
      .get(isAuthenticated, getWatchHistory)
      .delete(isAuthenticated, clearWatchHistory);

router.post("/history/:videoId", isAuthenticated, addToWatchHistory);

export { router as userRouter };