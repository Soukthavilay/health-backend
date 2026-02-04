import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { registerExpoPushToken } from '../controllers/notificationsController.js';

const router = Router();

router.post('/token', authenticate, registerExpoPushToken);

export default router;
