import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getAchievements, getRecentAchievements, getUserLevelController } from '../controllers/achievementController.js';

const router = Router();

router.get('/', authenticate, getAchievements);
router.get('/recent', authenticate, getRecentAchievements);
router.get('/level', authenticate, getUserLevelController);

export default router;
