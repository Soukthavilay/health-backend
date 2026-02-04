import { createMealLog, getMealLogsByDate, deleteMealLog } from '../models/mealLogModel.js';
import { getFoodById } from '../models/foodModel.js';
import { calculateNutrition } from '../utils/nutritionCalculations.js';
import { getTodayDate } from '../utils/dateHelpers.js';

const VALID_MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

export const logMeal = async (req, res) => {
  try {
    const { food_id, custom_name, meal_type, grams, date } = req.body;

    if (!meal_type || !VALID_MEAL_TYPES.includes(meal_type)) {
      return res.status(400).json({ message: 'meal_type is required and must be one of: ' + VALID_MEAL_TYPES.join(', ') });
    }

    if (!grams || grams < 1 || grams > 5000) {
      return res.status(400).json({ message: 'grams must be between 1 and 5000' });
    }

    if (!food_id && !custom_name) {
      return res.status(400).json({ message: 'Either food_id or custom_name is required' });
    }

    const mealDate = date || getTodayDate();

    let calculatedNutrition;

    if (food_id) {
      const food = await getFoodById(food_id);
      if (!food) {
        return res.status(404).json({ message: 'Food not found' });
      }
      calculatedNutrition = calculateNutrition(food, Number(grams));
    } else {
      calculatedNutrition = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      };
    }

    const mealLog = await createMealLog({
      userId: req.user.id,
      foodId: food_id || null,
      customName: custom_name || null,
      mealType: meal_type,
      grams: Number(grams),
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

    const grouped = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };

    meals.forEach((meal) => {
      const mealData = {
        id: meal.id,
        food_id: meal.food_id,
        food_name: meal.food_name || meal.custom_name,
        custom_name: meal.custom_name,
        grams: meal.grams,
        calculated_calories: meal.calculated_calories,
        calculated_protein: meal.calculated_protein,
        calculated_carbs: meal.calculated_carbs,
        calculated_fat: meal.calculated_fat,
      };

      if (meal.meal_type === 'snack') {
        grouped.snacks.push(mealData);
      } else {
        grouped[meal.meal_type].push(mealData);
      }
    });

    return res.json(grouped);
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
