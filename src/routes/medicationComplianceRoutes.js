import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  markDone,
  getComplianceHistoryController,
  getComplianceStatsController,
} from '../controllers/medicationComplianceController.js';

const router = Router();

router.post('/:id/done', authenticate, markDone);
router.get('/:id/history', authenticate, getComplianceHistoryController);
router.get('/compliance', authenticate, getComplianceStatsController);

export default router;
