import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  logSleep,
  getSleepLogsController,
  getSleepAverageController,
  deleteSleepLogController,
} from '../controllers/sleepController.js';

const router = Router();

router.post('/', authenticate, logSleep);
router.get('/', authenticate, getSleepLogsController);
router.get('/average', authenticate, getSleepAverageController);
router.delete('/:id', authenticate, deleteSleepLogController);

export default router;
