import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getDailySummaryController } from '../controllers/nutritionController.js';

const router = Router();

router.get('/daily-summary', authenticate, getDailySummaryController);

export default router;
