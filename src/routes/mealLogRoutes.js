import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  logMeal,
  getMealsByDateController,
  deleteMealLogController,
} from '../controllers/mealLogController.js';

const router = Router();

router.post('/', authenticate, logMeal);
router.get('/', authenticate, getMealsByDateController);
router.delete('/:id', authenticate, deleteMealLogController);

export default router;
