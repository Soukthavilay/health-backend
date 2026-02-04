import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { searchFoodsController, createCustomFood } from '../controllers/foodController.js';

const router = Router();

router.get('/', authenticate, searchFoodsController);
router.post('/', authenticate, createCustomFood);

export default router;
