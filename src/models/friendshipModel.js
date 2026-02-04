import pool from '../config/db.js';

export const sendFriendRequest = async ({ userId, friendId }) => {
  const [result] = await pool.query(
    'INSERT INTO Friendships (user_id, friend_id, status) VALUES (?, ?, ?)',
    [userId, friendId, 'pending']
  );
  return { id: result.insertId, user_id: userId, friend_id: friendId, status: 'pending' };
};

export const getFriends = async ({ userId, status }) => {
  let query = `
    SELECT f.*, u.username, u.email
    FROM Friendships f
    JOIN Users u ON f.friend_id = u.id
    WHERE f.user_id = ?
  `;
  const params = [userId];
  
  if (status) {
    query += ' AND f.status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY f.created_at DESC';
  
  const [rows] = await pool.query(query, params);
  return rows;
};

export const getPendingRequests = async ({ userId }) => {
  const [rows] = await pool.query(
    `SELECT f.*, u.username, u.email
     FROM Friendships f
     JOIN Users u ON f.user_id = u.id
     WHERE f.friend_id = ? AND f.status = 'pending'
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows;
};

export const updateFriendRequest = async ({ requestId, userId, action }) => {
  const [friendship] = await pool.query(
    'SELECT * FROM Friendships WHERE id = ? AND friend_id = ?',
    [requestId, userId]
  );
  
  if (friendship.length === 0) {
    return null;
  }
  
  const newStatus = action === 'accept' ? 'accepted' : 'rejected';
  
  await pool.query(
    'UPDATE Friendships SET status = ? WHERE id = ?',
    [newStatus, requestId]
  );
  
  if (action === 'accept') {
    await pool.query(
      'INSERT INTO Friendships (user_id, friend_id, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = ?',
      [userId, friendship[0].user_id, 'accepted', 'accepted']
    );
  }
  
  const [updated] = await pool.query('SELECT * FROM Friendships WHERE id = ?', [requestId]);
  return updated[0];
};

export const checkFriendshipExists = async ({ userId, friendId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM Friendships WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)',
    [userId, friendId, friendId, userId]
  );
  return rows.length > 0;
};
