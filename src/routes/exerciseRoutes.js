import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  logExercise,
  getExerciseLogsController,
  getExerciseStreakController,
  getExerciseStatsController,
  deleteExerciseLogController,
} from '../controllers/exerciseController.js';

const router = Router();

router.post('/', authenticate, logExercise);
router.get('/', authenticate, getExerciseLogsController);
router.get('/streak', authenticate, getExerciseStreakController);
router.get('/stats', authenticate, getExerciseStatsController);
router.delete('/:id', authenticate, deleteExerciseLogController);

export default router;
