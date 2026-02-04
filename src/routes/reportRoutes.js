import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getWeeklyReport, getMonthlyReport } from '../controllers/reportController.js';

const router = Router();

router.get('/weekly', authenticate, getWeeklyReport);
router.get('/monthly', authenticate, getMonthlyReport);

export default router;
