import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { getBodyPartsController, checkSymptoms } from '../controllers/symptomController.js';

const router = Router();

router.get('/body-parts', authenticate, getBodyPartsController);
router.post('/check', authenticate, checkSymptoms);

export default router;
