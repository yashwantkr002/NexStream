import express from 'express';
import { saveProgress, getProgress, getAllProgress } from '../controllers/videoProgress.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Save or update progress
router.post('/save', isAuthenticated, saveProgress);
// Get progress for a video
router.get('/', isAuthenticated, getProgress);
// Get all progress for user (optional)
router.get('/all', isAuthenticated, getAllProgress);

export default router;
