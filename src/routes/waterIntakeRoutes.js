import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  logWaterIntake,
  getWaterIntakeByDateController,
  getWeeklyWaterIntake,
  deleteWaterIntakeController,
} from '../controllers/waterIntakeController.js';

const router = Router();

router.post('/', authenticate, logWaterIntake);
router.get('/', authenticate, getWaterIntakeByDateController);
router.get('/weekly', authenticate, getWeeklyWaterIntake);
router.delete('/:id', authenticate, deleteWaterIntakeController);

export default router;
