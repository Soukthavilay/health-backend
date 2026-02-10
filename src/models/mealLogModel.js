import pool from '../config/db.js';

export const createMealLog = async ({ userId, foodId, customName, mealType, grams, calculatedNutrition, date }) => {
  const [result] = await pool.query(
    `INSERT INTO MealLogs (user_id, food_id, custom_name, meal_type, grams, calculated_calories, calculated_protein, calculated_carbs, calculated_fat, date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      foodId || null,
      customName || null,
      mealType,
      grams,
      calculatedNutrition.calories,
      calculatedNutrition.protein,
      calculatedNutrition.carbs,
      calculatedNutrition.fat,
      date,
    ]
  );
  return {
    id: result.insertId,
    user_id: userId,
    food_id: foodId,
    custom_name: customName,
    meal_type: mealType,
    grams,
    calculated_calories: calculatedNutrition.calories,
    calculated_protein: calculatedNutrition.protein,
    calculated_carbs: calculatedNutrition.carbs,
    calculated_fat: calculatedNutrition.fat,
    date,
  };
};

export const getMealLogsByDate = async ({ userId, date }) => {
  const [rows] = await pool.query(
    `SELECT ml.id, ml.user_id, ml.food_id, ml.custom_name, ml.meal_type, ml.grams,
            ml.calculated_calories, ml.calculated_protein, ml.calculated_carbs, ml.calculated_fat,
            ml.date, ml.created_at as logged_at, f.name as food_name
     FROM MealLogs ml
     LEFT JOIN Foods f ON ml.food_id = f.id
     WHERE ml.user_id = ? AND ml.date = ?
     ORDER BY ml.meal_type, ml.created_at ASC`,
    [userId, date]
  );
  return rows;
};

export const deleteMealLog = async ({ userId, id }) => {
  const [result] = await pool.query(
    'DELETE FROM MealLogs WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

export const getDailySummary = async ({ userId, date }) => {
  const [rows] = await pool.query(
    `SELECT 
       SUM(calculated_calories) as total_calories,
       SUM(calculated_protein) as total_protein,
       SUM(calculated_carbs) as total_carbs,
       SUM(calculated_fat) as total_fat
     FROM MealLogs
     WHERE user_id = ? AND date = ?`,
    [userId, date]
  );
  return rows[0];
};
