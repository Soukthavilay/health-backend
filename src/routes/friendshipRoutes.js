import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getFriendsController,
  sendFriendRequestController,
  handleFriendRequest,
  getPendingRequestsController,
} from '../controllers/friendshipController.js';

const router = Router();

router.get('/', authenticate, getFriendsController);
router.post('/request', authenticate, sendFriendRequestController);
router.put('/request/:id', authenticate, handleFriendRequest);
router.get('/requests/pending', authenticate, getPendingRequestsController);

export default router;
