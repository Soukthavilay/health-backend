import {
  createChallenge,
  getChallenges,
  getChallengeById,
  joinChallenge,
  getLeaderboard,
  checkParticipation,
} from '../models/challengeModel.js';

const VALID_CHALLENGE_TYPES = ['steps', 'exercise_minutes', 'water_intake', 'weight_loss', 'sleep_hours'];

export const createChallengeController = async (req, res) => {
  try {
    const { name, description, type, goal_value, start_date, end_date, is_public } = req.body;

    if (!name || !type || !goal_value || !start_date || !end_date) {
      return res.status(400).json({ message: 'name, type, goal_value, start_date, and end_date are required' });
    }

    if (!VALID_CHALLENGE_TYPES.includes(type)) {
      return res.status(400).json({ message: 'type must be one of: ' + VALID_CHALLENGE_TYPES.join(', ') });
    }

    if (goal_value <= 0) {
      return res.status(400).json({ message: 'goal_value must be positive' });
    }

    const startDate = new Date(start_date);
    const endDate = new Date(end_date);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ message: 'end_date must be after start_date' });
    }

    const challenge = await createChallenge({
      name: String(name),
      description: description || null,
      type,
      goalValue: Number(goal_value),
      startDate: start_date,
      endDate: end_date,
      createdBy: req.user.id,
      isPublic: is_public,
    });

    return res.status(201).json(challenge);
  } catch (err) {
    console.error('Create challenge error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getChallengesController = async (req, res) => {
  try {
    const status = req.query.status || 'active';
    
    const challenges = await getChallenges({ isPublic: true, status });

    const enriched = challenges.map((challenge) => ({
      id: challenge.id,
      name: challenge.name,
      type: challenge.type,
      goal_value: challenge.goal_value,
      participants_count: Number(challenge.participants_count),
      start_date: challenge.start_date,
      end_date: challenge.end_date,
      created_by: challenge.created_by,
    }));

    return res.json(enriched);
  } catch (err) {
    console.error('Get challenges error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const joinChallengeController = async (req, res) => {
  try {
    const challengeId = Number(req.params.id);

    if (isNaN(challengeId)) {
      return res.status(400).json({ message: 'Invalid challenge ID' });
    }

    const challenge = await getChallengeById(challengeId);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const alreadyJoined = await checkParticipation({ challengeId, userId: req.user.id });
    if (alreadyJoined) {
      return res.status(400).json({ message: 'Already joined this challenge' });
    }

    const participant = await joinChallenge({ challengeId, userId: req.user.id });

    return res.status(201).json({ participant_id: participant.id });
  } catch (err) {
    console.error('Join challenge error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getLeaderboardController = async (req, res) => {
  try {
    const challengeId = Number(req.params.id);

    if (isNaN(challengeId)) {
      return res.status(400).json({ message: 'Invalid challenge ID' });
    }

    const leaderboard = await getLeaderboard({ challengeId });

    const enriched = leaderboard.map((entry, index) => ({
      rank: index + 1,
      user: {
        id: entry.user_id,
        username: entry.username,
      },
      score: Number(entry.score),
    }));

    return res.json(enriched);
  } catch (err) {
    console.error('Get leaderboard error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
