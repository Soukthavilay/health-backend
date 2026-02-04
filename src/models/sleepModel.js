import pool from '../config/db.js';

export const createSleepLog = async ({ userId, sleepTime, wakeTime, durationHours, quality, notes }) => {
  const [result] = await pool.query(
    'INSERT INTO SleepLogs (user_id, sleep_time, wake_time, duration_hours, quality, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, sleepTime, wakeTime, durationHours, quality || null, notes || null]
  );
  return {
    id: result.insertId,
    user_id: userId,
    sleep_time: sleepTime,
    wake_time: wakeTime,
    duration_hours: durationHours,
    quality,
    notes,
  };
};

export const getSleepLogs = async ({ userId, fromDate, toDate }) => {
  const [rows] = await pool.query(
    `SELECT id, user_id, sleep_time, wake_time, duration_hours, quality, notes, created_at
     FROM SleepLogs
     WHERE user_id = ? AND sleep_time >= ? AND sleep_time <= ?
     ORDER BY sleep_time DESC`,
    [userId, fromDate, toDate]
  );
  return rows;
};

export const deleteSleepLog = async ({ userId, id }) => {
  const [result] = await pool.query(
    'DELETE FROM SleepLogs WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

export const getAverageStats = async ({ userId, days }) => {
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);

  const [rows] = await pool.query(
    `SELECT 
       AVG(duration_hours) as avg_duration,
       AVG(TIME_TO_SEC(TIME(sleep_time))) as avg_sleep_time_seconds,
       AVG(TIME_TO_SEC(TIME(wake_time))) as avg_wake_time_seconds,
       AVG(quality) as avg_quality,
       COUNT(*) as total_records
     FROM SleepLogs
     WHERE user_id = ? AND sleep_time >= ?`,
    [userId, fromDate]
  );
  return rows;
};
