
import { Router } from "express";
import {
  register,
  login,
  refreshAccessToken,
  getWatchHistory,
  addToWatchHistory,
  forgotPassword,
  logout,
  getCurrentUser,
  updateUserProfile,
  resetPassword,
  changePassword,
  clearWatchHistory,
} from "../controllers/user.controller.js";

import { upload, imageUpload } from "../middlewares/multer.middleware.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

// Registration and authentication
router.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  register
);

router.post("/login", upload.none(), login);

// Refresh token is read from the HttpOnly cookie.
router.post("/refresh-token", refreshAccessToken);

router.post("/logout", isAuthenticated, logout);

// Profile management
router.get("/current-user", isAuthenticated, getCurrentUser);
router.patch(
  "/update-profile",
  isAuthenticated,
  imageUpload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  updateUserProfile
);
router.post("/change-password", isAuthenticated, changePassword);

// Password recovery
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Watch history
router
  .route("/history")
  .get(isAuthenticated, getWatchHistory)
  .delete(isAuthenticated, clearWatchHistory);

router.post("/history/:videoId", isAuthenticated, addToWatchHistory);

export { router as userRouter };
