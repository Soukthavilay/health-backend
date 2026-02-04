import {
  createExerciseLog,
  getExerciseLogs,
  deleteExerciseLog,
  getExerciseStats,
  getStreak,
  initializeStreak,
  updateStreak,
} from '../models/exerciseModel.js';
import { calculateCalories, calculateStreak } from '../utils/exerciseCalculations.js';
import { getDateRange, formatDate } from '../utils/dateHelpers.js';

const VALID_TYPES = ['running', 'walking', 'gym', 'yoga', 'swimming', 'cycling', 'other'];

export const logExercise = async (req, res) => {
  try {
    const { type, duration_min, calories, notes, exercised_at } = req.body;

    if (!type || !VALID_TYPES.includes(type)) {
      return res.status(400).json({ message: 'type is required and must be one of: ' + VALID_TYPES.join(', ') });
    }

    if (!duration_min || duration_min < 1 || duration_min > 600) {
      return res.status(400).json({ message: 'duration_min must be between 1 and 600' });
    }

    const exercisedAtDate = exercised_at ? new Date(exercised_at) : new Date();
    
    if (exercisedAtDate > new Date()) {
      return res.status(400).json({ message: 'exercised_at cannot be in the future' });
    }

    const calculatedCalories = calories || calculateCalories(type, Number(duration_min));

    const exercise = await createExerciseLog({
      userId: req.user.id,
      type,
      durationMin: Number(duration_min),
      calories: calculatedCalories,
      notes,
      exercisedAt: exercisedAtDate,
    });

    await updateExerciseStreak(req.user.id, exercisedAtDate);

    return res.status(201).json(exercise);
  } catch (err) {
    console.error('Log exercise error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const updateExerciseStreak = async (userId, exerciseDate) => {
  let streakData = await getStreak({ userId });
  
  if (!streakData) {
    streakData = await initializeStreak({ userId });
  }

  const exerciseDateOnly = formatDate(exerciseDate);
  const { currentStreak, shouldUpdate } = calculateStreak(
    streakData.last_exercise_date,
    exerciseDateOnly
  );

  if (!shouldUpdate) {
    return;
  }

  let newCurrentStreak;
  if (currentStreak === 'increment') {
    newCurrentStreak = streakData.current_streak + 1;
  } else {
    newCurrentStreak = currentStreak;
  }

  const newLongestStreak = Math.max(newCurrentStreak, streakData.longest_streak);

  await updateStreak({
    userId,
    currentStreak: newCurrentStreak,
    longestStreak: newLongestStreak,
    lastExerciseDate: exerciseDateOnly,
  });
};

export const getExerciseLogsController = async (req, res) => {
  try {
    const { from, to } = getDateRange(req.query.from, req.query.to);

    const logs = await getExerciseLogs({
      userId: req.user.id,
      fromDate: from,
      toDate: to,
    });

    return res.json(logs);
  } catch (err) {
    console.error('Get exercise logs error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getExerciseStreakController = async (req, res) => {
  try {
    let streakData = await getStreak({ userId: req.user.id });
    
    if (!streakData) {
      streakData = await initializeStreak({ userId: req.user.id });
    }

    return res.json({
      current_streak: streakData.current_streak,
      longest_streak: streakData.longest_streak,
      last_exercise_date: streakData.last_exercise_date,
    });
  } catch (err) {
    console.error('Get exercise streak error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getExerciseStatsController = async (req, res) => {
  try {
    const { from, to } = getDateRange(req.query.from, req.query.to);

    const stats = await getExerciseStats({
      userId: req.user.id,
      fromDate: from,
      toDate: to,
    });

    let totalSessions = 0;
    let totalMinutes = 0;
    let totalCalories = 0;
    const byType = {};

    stats.forEach((row) => {
      const sessions = Number(row.total_sessions);
      const minutes = Number(row.total_minutes);
      const calories = Number(row.total_calories);

      totalSessions += sessions;
      totalMinutes += minutes;
      totalCalories += calories;

      byType[row.type] = {
        sessions,
        minutes,
        calories,
      };
    });

    return res.json({
      total_sessions: totalSessions,
      total_minutes: totalMinutes,
      total_calories: totalCalories,
      by_type: byType,
    });
  } catch (err) {
    console.error('Get exercise stats error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteExerciseLogController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const deleted = await deleteExerciseLog({
      userId: req.user.id,
      id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Exercise log not found' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error('Delete exercise log error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
