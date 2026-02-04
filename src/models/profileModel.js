import pool from '../config/db.js';

export const getProfileByUserId = async (userId) => {
  const [rows] = await pool.query(
    'SELECT user_id, full_name, birthdate, age, height_cm, weight_kg, daily_water_goal_ml, daily_calorie_goal, created_at, updated_at FROM UserProfiles WHERE user_id = ?',
    [userId]
  );
  return rows[0] || null;
};

export const upsertProfile = async ({ userId, fullName, birthdate, age, heightCm, weightKg, dailyWaterGoalMl, dailyCalorieGoal }) => {
  await pool.query(
    `INSERT INTO UserProfiles (user_id, full_name, birthdate, age, height_cm, weight_kg, daily_water_goal_ml, daily_calorie_goal)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       full_name = VALUES(full_name),
       birthdate = VALUES(birthdate),
       age = VALUES(age),
       height_cm = VALUES(height_cm),
       weight_kg = VALUES(weight_kg),
       daily_water_goal_ml = VALUES(daily_water_goal_ml),
       daily_calorie_goal = VALUES(daily_calorie_goal)`,
    [userId, fullName, birthdate || null, age ?? null, heightCm ?? null, weightKg ?? null, dailyWaterGoalMl ?? null, dailyCalorieGoal ?? null]
  );

  return getProfileByUserId(userId);
};
