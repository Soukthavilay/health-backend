import pool from '../config/db.js';

export const createGoal = async ({ userId, type, targetValue, unit, deadline, description }) => {
  const [result] = await pool.query(
    `INSERT INTO HealthGoals (user_id, type, target_value, unit, deadline, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, type, targetValue, unit, deadline || null, description || null]
  );
  return {
    id: result.insertId,
    user_id: userId,
    type,
    target_value: targetValue,
    current_value: 0,
    unit,
    deadline,
    description,
    status: 'active',
  };
};

export const getGoalsByUser = async ({ userId, status }) => {
  let query = 'SELECT * FROM HealthGoals WHERE user_id = ?';
  const params = [userId];
  
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY created_at DESC';
  
  const [rows] = await pool.query(query, params);
  return rows;
};

export const getGoalById = async ({ userId, id }) => {
  const [rows] = await pool.query(
    'SELECT * FROM HealthGoals WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return rows[0] || null;
};

export const updateGoal = async ({ userId, id, updates }) => {
  const allowedFields = ['target_value', 'deadline', 'description', 'status', 'current_value'];
  const fields = [];
  const values = [];
  
  Object.keys(updates).forEach((key) => {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  });
  
  if (fields.length === 0) {
    return null;
  }
  
  values.push(id, userId);
  
  await pool.query(
    `UPDATE HealthGoals SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  );
  
  return getGoalById({ userId, id });
};

export const deleteGoal = async ({ userId, id }) => {
  const [result] = await pool.query(
    'DELETE FROM HealthGoals WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

export const addProgressEntry = async ({ goalId, value, notes }) => {
  const [result] = await pool.query(
    'INSERT INTO GoalProgress (goal_id, value, notes) VALUES (?, ?, ?)',
    [goalId, value, notes || null]
  );
  return {
    id: result.insertId,
    goal_id: goalId,
    value,
    notes,
  };
};

export const getProgressHistory = async ({ goalId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM GoalProgress WHERE goal_id = ? ORDER BY recorded_at DESC',
    [goalId]
  );
  return rows;
};
