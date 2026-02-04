import pool from '../config/db.js';

export const findByUsername = async (username) => {
  const [rows] = await pool.query('SELECT * FROM Users WHERE username = ?', [username]);
  return rows[0];
};

export const findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
  return rows[0];
};

export const findById = async (id) => {
  const [rows] = await pool.query('SELECT id, username, email, created_at FROM Users WHERE id = ?', [id]);
  return rows[0];
};

export const createUser = async ({ username, email, passwordHash }) => {
  const [result] = await pool.query(
    'INSERT INTO Users (username, password, email, created_at) VALUES (?, ?, ?, NOW())',
    [username, passwordHash, email]
  );
  return { id: result.insertId, username, email };
};
