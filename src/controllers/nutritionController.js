import { getDailySummary } from '../models/mealLogModel.js';
import { getProfileByUserId } from '../models/profileModel.js';
import { getTodayDate } from '../utils/dateHelpers.js';

export const getDailySummaryController = async (req, res) => {
  try {
    const date = req.query.date || getTodayDate();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const summary = await getDailySummary({
      userId: req.user.id,
      date,
    });

    const profile = await getProfileByUserId(req.user.id);
    const goalCalories = profile?.daily_calorie_goal || 2000;

    return res.json({
      total_calories: Number(summary.total_calories) || 0,
      protein_g: Number(summary.total_protein) || 0,
      carbs_g: Number(summary.total_carbs) || 0,
      fat_g: Number(summary.total_fat) || 0,
      goal_calories: goalCalories,
    });
  } catch (err) {
    console.error('Get daily summary error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
