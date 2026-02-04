import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { logPeriod, getPeriodLogsController, getPredictionsController } from '../controllers/periodController.js';

const router = Router();

router.post('/', authenticate, logPeriod);
router.get('/', authenticate, getPeriodLogsController);
router.get('/predictions', authenticate, getPredictionsController);

export default router;
