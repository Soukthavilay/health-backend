import pool from '../config/db.js';

export const getAllAchievements = async () => {
  const [rows] = await pool.query('SELECT * FROM Achievements ORDER BY category, rarity');
  return rows;
};

export const getUserAchievements = async ({ userId }) => {
  const [rows] = await pool.query(
    `SELECT a.*, ua.progress, ua.unlocked, ua.unlocked_at
     FROM Achievements a
     LEFT JOIN UserAchievements ua ON a.id = ua.achievement_id AND ua.user_id = ?
     ORDER BY a.category, a.rarity`,
    [userId]
  );
  return rows;
};

export const getUserAchievement = async ({ userId, achievementId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM UserAchievements WHERE user_id = ? AND achievement_id = ?',
    [userId, achievementId]
  );
  return rows[0] || null;
};

export const unlockAchievement = async ({ userId, achievementId }) => {
  await pool.query(
    `INSERT INTO UserAchievements (user_id, achievement_id, progress, unlocked, unlocked_at)
     VALUES (?, ?, 100, TRUE, NOW())
     ON DUPLICATE KEY UPDATE progress = 100, unlocked = TRUE, unlocked_at = NOW()`,
    [userId, achievementId]
  );
};

export const updateProgress = async ({ userId, achievementId, progress }) => {
  await pool.query(
    `INSERT INTO UserAchievements (user_id, achievement_id, progress, unlocked)
     VALUES (?, ?, ?, FALSE)
     ON DUPLICATE KEY UPDATE progress = ?`,
    [userId, achievementId, progress, progress]
  );
};

export const getRecentUnlocked = async ({ userId, limit }) => {
  const [rows] = await pool.query(
    `SELECT a.*, ua.unlocked_at
     FROM UserAchievements ua
     JOIN Achievements a ON ua.achievement_id = a.id
     WHERE ua.user_id = ? AND ua.unlocked = TRUE
     ORDER BY ua.unlocked_at DESC
     LIMIT ?`,
    [userId, limit || 10]
  );
  return rows;
};

export const getUserLevel = async ({ userId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM UserLevels WHERE user_id = ?',
    [userId]
  );
  return rows[0] || null;
};

export const initializeUserLevel = async ({ userId }) => {
  await pool.query(
    'INSERT INTO UserLevels (user_id, level, total_points) VALUES (?, 1, 0)',
    [userId]
  );
  return { level: 1, total_points: 0, current_level_points: 0, next_level_points: 100 };
};

export const addPoints = async ({ userId, points }) => {
  const userLevel = await getUserLevel({ userId });
  
  if (!userLevel) {
    await initializeUserLevel({ userId });
  }
  
  await pool.query(
    'UPDATE UserLevels SET total_points = total_points + ? WHERE user_id = ?',
    [points, userId]
  );
  
  const updated = await getUserLevel({ userId });
  const newLevel = calculateLevel(updated.total_points);
  
  if (newLevel > updated.level) {
    await pool.query(
      'UPDATE UserLevels SET level = ? WHERE user_id = ?',
      [newLevel, userId]
    );
  }
  
  return getUserLevel({ userId });
};

const calculateLevel = (totalPoints) => {
  return Math.floor(Math.sqrt(totalPoints / 100)) + 1;
};
