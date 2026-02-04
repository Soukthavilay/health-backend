import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createMyReminder,
  deleteMyReminder,
  getMyReminder,
  getMyReminders,
  updateMyReminder,
} from '../controllers/remindersController.js';

const router = Router();

router.get('/', authenticate, getMyReminders);
router.post('/', authenticate, createMyReminder);
router.get('/:id', authenticate, getMyReminder);
router.put('/:id', authenticate, updateMyReminder);
router.delete('/:id', authenticate, deleteMyReminder);

export default router;
