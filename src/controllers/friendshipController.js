import { sendFriendRequest, getFriends, getPendingRequests, updateFriendRequest, checkFriendshipExists } from '../models/friendshipModel.js';
import { findById } from '../models/userModel.js';

export const getFriendsController = async (req, res) => {
  try {
    const friends = await getFriends({ userId: req.user.id, status: 'accepted' });
    
    const enriched = friends.map((friend) => ({
      id: friend.id,
      friend_id: friend.friend_id,
      username: friend.username,
      status: friend.status,
    }));
    
    return res.json(enriched);
  } catch (err) {
    console.error('Get friends error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const sendFriendRequestController = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({ message: 'user_id is required' });
    }

    if (user_id === req.user.id) {
      return res.status(400).json({ message: 'Cannot send friend request to yourself' });
    }

    const friendUser = await findById(user_id);
    if (!friendUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const exists = await checkFriendshipExists({ userId: req.user.id, friendId: user_id });
    if (exists) {
      return res.status(400).json({ message: 'Friendship already exists or request pending' });
    }

    const request = await sendFriendRequest({ userId: req.user.id, friendId: user_id });

    return res.status(201).json({ request_id: request.id });
  } catch (err) {
    console.error('Send friend request error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const handleFriendRequest = async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    const { action } = req.body;

    if (!action || !['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'action is required and must be accept or reject' });
    }

    const updated = await updateFriendRequest({ requestId, userId: req.user.id, action });

    if (!updated) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    return res.json(updated);
  } catch (err) {
    console.error('Handle friend request error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getPendingRequestsController = async (req, res) => {
  try {
    const requests = await getPendingRequests({ userId: req.user.id });
    
    const enriched = requests.map((request) => ({
      id: request.id,
      from_user_id: request.user_id,
      username: request.username,
      created_at: request.created_at,
    }));
    
    return res.json(enriched);
  } catch (err) {
    console.error('Get pending requests error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
