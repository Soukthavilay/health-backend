import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getProfile, upsertMyProfile } from '../controllers/profileController.js';

const router = Router();

router.get('/', authenticate, getProfile);
router.put('/', authenticate, upsertMyProfile);

export default router;
