import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createGoalController,
  getGoalsController,
  getGoalDetailController,
  updateGoalController,
  deleteGoalController,
} from '../controllers/goalController.js';

const router = Router();

router.post('/', authenticate, createGoalController);
router.get('/', authenticate, getGoalsController);
router.get('/:id', authenticate, getGoalDetailController);
router.put('/:id', authenticate, updateGoalController);
router.delete('/:id', authenticate, deleteGoalController);

export default router;
