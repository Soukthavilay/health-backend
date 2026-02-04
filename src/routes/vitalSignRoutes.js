import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  logVital,
  getVitalsController,
  getLatestVitalsController,
} from '../controllers/vitalSignController.js';

const router = Router();

router.post('/', authenticate, logVital);
router.get('/', authenticate, getVitalsController);
router.get('/latest', authenticate, getLatestVitalsController);

export default router;
