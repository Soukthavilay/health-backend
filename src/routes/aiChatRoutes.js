import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { chat, getSuggestionsController } from '../controllers/aiChatController.js';

const router = Router();

router.post('/chat', authenticate, chat);
router.get('/suggestions', authenticate, getSuggestionsController);

export default router;
