import pool from '../config/db.js';

export const createWaterIntake = async ({ userId, amountMl, loggedAt }) => {
  const [result] = await pool.query(
    'INSERT INTO WaterIntake (user_id, amount_ml, logged_at) VALUES (?, ?, ?)',
    [userId, amountMl, loggedAt]
  );
  return { id: result.insertId, user_id: userId, amount_ml: amountMl, logged_at: loggedAt };
};

export const getWaterIntakeByDate = async ({ userId, date }) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const [rows] = await pool.query(
    `SELECT id, user_id, amount_ml, logged_at 
     FROM WaterIntake 
     WHERE user_id = ? AND logged_at >= ? AND logged_at <= ?
     ORDER BY logged_at ASC`,
    [userId, startOfDay, endOfDay]
  );
  return rows;
};

export const getWaterIntakeWeekly = async ({ userId, startDate, endDate }) => {
  const [rows] = await pool.query(
    `SELECT DATE(logged_at) as date, SUM(amount_ml) as total_ml
     FROM WaterIntake
     WHERE user_id = ? AND DATE(logged_at) >= ? AND DATE(logged_at) <= ?
     GROUP BY DATE(logged_at)
     ORDER BY date ASC`,
    [userId, startDate, endDate]
  );
  return rows;
};

export const deleteWaterIntake = async ({ userId, id }) => {
  const [result] = await pool.query(
    'DELETE FROM WaterIntake WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

export const getDailyTotal = async ({ userId, date }) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const [rows] = await pool.query(
    `SELECT COALESCE(SUM(amount_ml), 0) as total
     FROM WaterIntake
     WHERE user_id = ? AND logged_at >= ? AND logged_at <= ?`,
    [userId, startOfDay, endOfDay]
  );
  return rows[0]?.total || 0;
};
