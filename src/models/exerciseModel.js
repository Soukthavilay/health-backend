import pool from '../config/db.js';

export const createExerciseLog = async ({ userId, type, durationMin, calories, notes, exercisedAt }) => {
  const [result] = await pool.query(
    'INSERT INTO ExerciseLogs (user_id, type, duration_min, calories, notes, exercised_at) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, type, durationMin, calories, notes || null, exercisedAt]
  );
  return {
    id: result.insertId,
    user_id: userId,
    type,
    duration_min: durationMin,
    calories,
    notes,
    exercised_at: exercisedAt,
  };
};

export const getExerciseLogs = async ({ userId, fromDate, toDate }) => {
  const [rows] = await pool.query(
    `SELECT id, user_id, type, duration_min, calories, notes, exercised_at
     FROM ExerciseLogs
     WHERE user_id = ? AND exercised_at >= ? AND exercised_at <= ?
     ORDER BY exercised_at DESC`,
    [userId, fromDate, toDate]
  );
  return rows;
};

export const deleteExerciseLog = async ({ userId, id }) => {
  const [result] = await pool.query(
    'DELETE FROM ExerciseLogs WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

export const getExerciseStats = async ({ userId, fromDate, toDate }) => {
  const [rows] = await pool.query(
    `SELECT 
       COUNT(*) as total_sessions,
       SUM(duration_min) as total_minutes,
       SUM(calories) as total_calories,
       type
     FROM ExerciseLogs
     WHERE user_id = ? AND exercised_at >= ? AND exercised_at <= ?
     GROUP BY type`,
    [userId, fromDate, toDate]
  );
  return rows;
};

export const getStreak = async ({ userId }) => {
  const [rows] = await pool.query(
    'SELECT current_streak, longest_streak, last_exercise_date FROM ExerciseStreaks WHERE user_id = ?',
    [userId]
  );
  return rows[0] || null;
};

export const initializeStreak = async ({ userId }) => {
  await pool.query(
    'INSERT INTO ExerciseStreaks (user_id, current_streak, longest_streak, last_exercise_date) VALUES (?, 0, 0, NULL)',
    [userId]
  );
  return { current_streak: 0, longest_streak: 0, last_exercise_date: null };
};

export const updateStreak = async ({ userId, currentStreak, longestStreak, lastExerciseDate }) => {
  await pool.query(
    `INSERT INTO ExerciseStreaks (user_id, current_streak, longest_streak, last_exercise_date)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       current_streak = VALUES(current_streak),
       longest_streak = VALUES(longest_streak),
       last_exercise_date = VALUES(last_exercise_date)`,
    [userId, currentStreak, longestStreak, lastExerciseDate]
  );
};
