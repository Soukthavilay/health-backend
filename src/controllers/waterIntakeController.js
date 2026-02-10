import {
  createWaterIntake,
  getWaterIntakeByDate,
  getWaterIntakeWeekly,
  deleteWaterIntake,
  getDailyTotal,
} from '../models/waterIntakeModel.js';
import { getProfileByUserId } from '../models/profileModel.js';
import { getTodayDate, formatDate, getLastNDays } from '../utils/dateHelpers.js';

export const logWaterIntake = async (req, res) => {
  try {
    const { amount_ml, logged_at } = req.body;

    if (!amount_ml || amount_ml < 1 || amount_ml > 5000) {
      return res.status(400).json({ message: 'amount_ml must be between 1 and 5000' });
    }

    const loggedAtDate = logged_at ? new Date(logged_at) : new Date();
    
    if (loggedAtDate > new Date()) {
      return res.status(400).json({ message: 'logged_at cannot be in the future' });
    }

    const intake = await createWaterIntake({
      userId: req.user.id,
      amountMl: Number(amount_ml),
      loggedAt: loggedAtDate,
    });

    const dailyTotal = await getDailyTotal({
      userId: req.user.id,
      date: loggedAtDate,
    });

    const profile = await getProfileByUserId(req.user.id);
    const goalMl = profile?.daily_water_goal_ml || 2000;

    return res.status(201).json({
      id: intake.id,
      amount_ml: intake.amount_ml,
      logged_at: intake.logged_at,
      daily_total: dailyTotal,
      goal_ml: goalMl,
    });
  } catch (err) {
    console.error('Log water intake error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getWaterIntakeByDateController = async (req, res) => {
  try {
    const date = req.query.date || getTodayDate();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const entries = await getWaterIntakeByDate({
      userId: req.user.id,
      date,
    });

    const totalMl = entries.reduce((sum, entry) => sum + Number(entry.amount_ml), 0);

    const profile = await getProfileByUserId(req.user.id);
    const goalMl = profile?.daily_water_goal_ml || 2000;

    return res.json({
      entries,
      total_ml: totalMl,
      goal_ml: goalMl,
    });
  } catch (err) {
    console.error('Get water intake error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getWeeklyWaterIntake = async (req, res) => {
  try {
    const last7Days = getLastNDays(7);
    const startDate = last7Days[0];
    const endDate = last7Days[6];

    const data = await getWaterIntakeWeekly({
      userId: req.user.id,
      startDate,
      endDate,
    });

    const dataMap = {};
    data.forEach((row) => {
      const key = typeof row.date === 'string' ? row.date.slice(0, 10) : formatDate(row.date);
      dataMap[key] = Number(row.total_ml);
    });

    const result = last7Days.map((date) => ({
      date,
      total_ml: dataMap[date] || 0,
    }));

    return res.json(result);
  } catch (err) {
    console.error('Get weekly water intake error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteWaterIntakeController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const deleted = await deleteWaterIntake({
      userId: req.user.id,
      id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Water intake entry not found' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error('Delete water intake error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
