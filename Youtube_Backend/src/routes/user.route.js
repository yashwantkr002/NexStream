import { Router } from "express";
import { register, login, getWatchHistory, addToWatchHistory, forgotPassword, logout, getCorrentUser, updateUserProfile, resetPassword,changePassword,clearWatchHistory} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(upload.fields([
    {
        name: "avatar",
        maxCount: 1
    },
    {
        name: "coverImage",
        maxCount: 1
    }
]), register);

router.route("/login").post(upload.none(),login);

router.get("/history", isAuthenticated, getWatchHistory);
router.post("/history/:videoId", isAuthenticated, addToWatchHistory);
router.post("/forgot-password", forgotPassword);
router.route("/logout").post(isAuthenticated, logout);
router.route("/current-user").get(isAuthenticated, getCorrentUser);
router.route("/change-password").post(isAuthenticated, changePassword);
router.route("/update-profile").patch(isAuthenticated, updateUserProfile);
router.post("/reset-password", resetPassword);
router.delete("/history", isAuthenticated, clearWatchHistory);
export { router as userRouter }