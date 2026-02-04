import pool from '../config/db.js';

export const markReminderDone = async ({ reminderId, userId, doneAt }) => {
  const [result] = await pool.query(
    'INSERT INTO MedicationCompliance (reminder_id, user_id, done_at) VALUES (?, ?, ?)',
    [reminderId, userId, doneAt]
  );
  return {
    id: result.insertId,
    reminder_id: reminderId,
    user_id: userId,
    done_at: doneAt,
  };
};

export const getComplianceHistory = async ({ reminderId, userId, fromDate, toDate }) => {
  const [rows] = await pool.query(
    `SELECT id, reminder_id, user_id, done_at, created_at
     FROM MedicationCompliance
     WHERE reminder_id = ? AND user_id = ? AND done_at >= ? AND done_at <= ?
     ORDER BY done_at DESC`,
    [reminderId, userId, fromDate, toDate]
  );
  return rows;
};

export const getComplianceStats = async ({ userId, fromDate, toDate }) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) as total_done
     FROM MedicationCompliance
     WHERE user_id = ? AND done_at >= ? AND done_at <= ?`,
    [userId, fromDate, toDate]
  );
  return rows[0];
};

export const getMedicineReminders = async ({ userId }) => {
  const [rows] = await pool.query(
    `SELECT id, type, time_of_day, days_of_week, enabled
     FROM RemindersV2
     WHERE user_id = ? AND type = 'medicine' AND enabled = 1`,
    [userId]
  );
  return rows;
};
