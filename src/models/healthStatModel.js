import pool from '../config/db.js';

export const createHealthStat = async ({ userId, height, weight, bmi }) => {
  const [result] = await pool.query(
    'INSERT INTO HealthStats (user_id, height, weight, bmi, recorded_at) VALUES (?, ?, ?, ?, NOW())',
    [userId, height, weight, bmi]
  );
  return { id: result.insertId, user_id: userId, height, weight, bmi };
};

export const getHealthStatsByUser = async (userId) => {
  const [rows] = await pool.query(
    'SELECT id, user_id, height, weight, bmi, recorded_at FROM HealthStats WHERE user_id = ? ORDER BY recorded_at DESC',
    [userId]
  );
  return rows;
};
