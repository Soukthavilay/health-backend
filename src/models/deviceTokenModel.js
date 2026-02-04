import pool from '../config/db.js';

export const upsertDeviceToken = async ({ userId, expoPushToken, enabled }) => {
  await pool.query(
    `INSERT INTO DeviceTokens (user_id, expo_push_token, enabled, last_seen_at)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       user_id = VALUES(user_id),
       enabled = VALUES(enabled),
       last_seen_at = NOW()`,
    [userId, expoPushToken, enabled ? 1 : 0]
  );

  const [rows] = await pool.query(
    'SELECT id, user_id, expo_push_token, enabled, last_seen_at, created_at FROM DeviceTokens WHERE expo_push_token = ?',
    [expoPushToken]
  );
  return rows[0];
};

export const listEnabledTokensForUser = async (userId) => {
  const [rows] = await pool.query(
    'SELECT expo_push_token FROM DeviceTokens WHERE user_id = ? AND enabled = TRUE',
    [userId]
  );
  return rows.map((r) => r.expo_push_token);
};

export const setTokenEnabled = async ({ userId, expoPushToken, enabled }) => {
  await pool.query(
    'UPDATE DeviceTokens SET enabled = ?, last_seen_at = NOW() WHERE user_id = ? AND expo_push_token = ?',
    [enabled ? 1 : 0, userId, expoPushToken]
  );
};
