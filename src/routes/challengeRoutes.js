import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createChallengeController,
  getChallengesController,
  joinChallengeController,
  getLeaderboardController,
} from '../controllers/challengeController.js';

const router = Router();

router.post('/', authenticate, createChallengeController);
router.get('/', authenticate, getChallengesController);
router.post('/:id/join', authenticate, joinChallengeController);
router.get('/:id/leaderboard', authenticate, getLeaderboardController);

export default router;
