import pool from '../config/db.js';

export const searchFoods = async ({ query, limit, userId }) => {
  const searchPattern = `%${query}%`;
  const limitNum = limit || 20;

  const [rows] = await pool.query(
    `SELECT id, name, calories_per_100g, protein_g, carbs_g, fat_g, is_custom
     FROM Foods
     WHERE (is_custom = FALSE OR created_by = ?) AND name LIKE ?
     ORDER BY is_custom ASC, name ASC
     LIMIT ?`,
    [userId, searchPattern, limitNum]
  );
  return rows;
};

export const createFood = async ({ name, caloriesPer100g, proteinG, carbsG, fatG, fiberG, createdBy }) => {
  const [result] = await pool.query(
    `INSERT INTO Foods (name, calories_per_100g, protein_g, carbs_g, fat_g, fiber_g, is_custom, created_by)
     VALUES (?, ?, ?, ?, ?, ?, TRUE, ?)`,
    [name, caloriesPer100g, proteinG || null, carbsG || null, fatG || null, fiberG || null, createdBy]
  );
  return {
    id: result.insertId,
    name,
    calories_per_100g: caloriesPer100g,
    protein_g: proteinG,
    carbs_g: carbsG,
    fat_g: fatG,
    fiber_g: fiberG,
    is_custom: true,
  };
};

export const getFoodById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, name, calories_per_100g, protein_g, carbs_g, fat_g, fiber_g, is_custom FROM Foods WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};
