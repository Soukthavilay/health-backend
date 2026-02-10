import pool from '../config/db.js';

let remindersSchemaEnsured = false;

const ensureRemindersSchema = async () => {
  if (remindersSchemaEnsured) return;
  await pool.query(
    `CREATE TABLE IF NOT EXISTS RemindersV2 (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      type VARCHAR(50) NOT NULL,
      title VARCHAR(200) NOT NULL,
      message TEXT,
      time_of_day VARCHAR(8) NOT NULL,
      days_of_week VARCHAR(50) NOT NULL,
      timezone VARCHAR(80) NOT NULL,
      enabled BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
      INDEX idx_user_enabled (user_id, enabled),
      INDEX idx_user_created (user_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
  );
  remindersSchemaEnsured = true;
};

export const createReminder = async ({ userId, type, title, message, timeOfDay, daysOfWeek, timezone, enabled }) => {
  await ensureRemindersSchema();
  const [result] = await pool.query(
    `INSERT INTO RemindersV2 (user_id, type, title, message, time_of_day, days_of_week, timezone, enabled)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, type, title, message || null, timeOfDay, daysOfWeek, timezone, enabled ? 1 : 0]
  );

  return getReminderById({ userId, id: result.insertId });
};

export const getReminderById = async ({ userId, id }) => {
  await ensureRemindersSchema();
  const [rows] = await pool.query(
    `SELECT id, user_id, type, title, message, time_of_day, days_of_week, timezone, enabled, created_at, updated_at
     FROM RemindersV2 WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return rows[0] || null;
};

export const listReminders = async (userId) => {
  await ensureRemindersSchema();
  const [rows] = await pool.query(
    `SELECT id, user_id, type, title, message, time_of_day, days_of_week, timezone, enabled, created_at, updated_at
     FROM RemindersV2 WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
};

export const updateReminder = async ({ userId, id, patch }) => {
  await ensureRemindersSchema();
  const existing = await getReminderById({ userId, id });
  if (!existing) return null;

  const next = {
    type: patch.type ?? existing.type,
    title: patch.title ?? existing.title,
    message: patch.message ?? existing.message,
    timeOfDay: patch.timeOfDay ?? existing.time_of_day,
    daysOfWeek: patch.daysOfWeek ?? existing.days_of_week,
    timezone: patch.timezone ?? existing.timezone,
    enabled: patch.enabled ?? !!existing.enabled,
  };

  await pool.query(
    `UPDATE RemindersV2
     SET type = ?, title = ?, message = ?, time_of_day = ?, days_of_week = ?, timezone = ?, enabled = ?
     WHERE id = ? AND user_id = ?`,
    [
      next.type,
      next.title,
      next.message || null,
      next.timeOfDay,
      next.daysOfWeek,
      next.timezone,
      next.enabled ? 1 : 0,
      id,
      userId,
    ]
  );

  return getReminderById({ userId, id });
};

export const deleteReminder = async ({ userId, id }) => {
  await ensureRemindersSchema();
  const [result] = await pool.query('DELETE FROM RemindersV2 WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
};

export const listEnabledReminders = async () => {
  await ensureRemindersSchema();
  const [rows] = await pool.query(
    `SELECT id, user_id, type, title, message, time_of_day, days_of_week, timezone
     FROM RemindersV2 WHERE enabled = TRUE`
  );
  return rows;
};

export const createReminderLog = async ({ reminderId, userId, timezone, localDate, localTime, status, errorMessage }) => {
  await pool.query(
    `INSERT INTO ReminderLogs (reminder_id, user_id, timezone, local_date, local_time, status, error_message)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE status = VALUES(status), error_message = VALUES(error_message), sent_at = NOW()`,
    [reminderId, userId, timezone, localDate, localTime, status, errorMessage || null]
  );
};
