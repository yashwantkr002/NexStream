import { Router } from 'express';
import { saveProgress, getProgress, getAllProgress } from '../controllers/videoProgress.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(isAuthenticated); // Always keep tracking secure

router.post('/save', saveProgress);
router.get('/', getProgress);
router.get('/all', getAllProgress);

export default router;