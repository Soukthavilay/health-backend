import { createMealLog, getMealLogsByDate, deleteMealLog } from '../models/mealLogModel.js';
import { getFoodById } from '../models/foodModel.js';
import { calculateNutrition } from '../utils/nutritionCalculations.js';
import { getTodayDate } from '../utils/dateHelpers.js';

const VALID_MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

export const logMeal = async (req, res) => {
  try {
    const { food_id, custom_name, food_name, meal_type, grams, calories, date } = req.body;

    if (!meal_type || !VALID_MEAL_TYPES.includes(meal_type)) {
      return res.status(400).json({ message: 'meal_type is required and must be one of: ' + VALID_MEAL_TYPES.join(', ') });
    }

    const resolvedCustomName = custom_name || food_name || null;

    if (!food_id && !resolvedCustomName) {
      return res.status(400).json({ message: 'Either food_id or custom_name/food_name is required' });
    }

    // grams is required when logging by food_id; for custom meals default to 100g
    const resolvedGrams = food_id ? Number(grams) : Number(grams || 100);
    if (!resolvedGrams || resolvedGrams < 1 || resolvedGrams > 5000) {
      return res.status(400).json({ message: 'grams must be between 1 and 5000' });
    }

    const mealDate = date || getTodayDate();

    let calculatedNutrition;

    if (food_id) {
      const food = await getFoodById(food_id);
      if (!food) {
        return res.status(404).json({ message: 'Food not found' });
      }
      calculatedNutrition = calculateNutrition(food, resolvedGrams);
    } else {
      const cals = calories !== undefined ? Number(calories) : 0;
      calculatedNutrition = {
        calories: isNaN(cals) ? 0 : cals,
        protein: 0,
        carbs: 0,
        fat: 0,
      };
    }

    const mealLog = await createMealLog({
      userId: req.user.id,
      foodId: food_id || null,
      customName: resolvedCustomName,
      mealType: meal_type,
      grams: resolvedGrams,
      calculatedNutrition,
      date: mealDate,
    });

    return res.status(201).json(mealLog);
  } catch (err) {
    console.error('Log meal error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMealsByDateController = async (req, res) => {
  try {
    const date = req.query.date || getTodayDate();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const meals = await getMealLogsByDate({
      userId: req.user.id,
      date,
    });

    const result = (Array.isArray(meals) ? meals : []).map((meal) => ({
      id: meal.id,
      food_id: meal.food_id,
      meal_type: meal.meal_type,
      food_name: meal.food_name || meal.custom_name,
      custom_name: meal.custom_name,
      grams: meal.grams,
      calories: Number(meal.calculated_calories) || 0,
      protein_g: Number(meal.calculated_protein) || 0,
      carbs_g: Number(meal.calculated_carbs) || 0,
      fat_g: Number(meal.calculated_fat) || 0,
      logged_at: meal.logged_at,
    }));

    return res.json(result);
  } catch (err) {
    console.error('Get meals by date error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteMealLogController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const deleted = await deleteMealLog({
      userId: req.user.id,
      id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Meal log not found' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error('Delete meal log error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
