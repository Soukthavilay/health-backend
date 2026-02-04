import { Router } from 'express';
import { addHealthStat, getHealthStats } from '../controllers/healthStatsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, getHealthStats);
router.post('/', authenticate, addHealthStat);

export default router;
