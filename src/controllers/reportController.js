import { getWaterIntakeWeekly } from '../models/waterIntakeModel.js';
import { getExerciseStats, getStreak } from '../models/exerciseModel.js';
import { getAverageStats } from '../models/sleepModel.js';
import { getDailySummary } from '../models/mealLogModel.js';
import { getHealthStatsByUser } from '../models/healthStatModel.js';
import { generateWeeklyInsights, calculateWeekDates, calculateMonthDates } from '../utils/reportGenerator.js';
import { formatDate } from '../utils/dateHelpers.js';

export const getWeeklyReport = async (req, res) => {
  try {
    const weekStart = req.query.week_start || getMonday(new Date());
    
    const { week_start, week_end } = calculateWeekDates(weekStart);
    
    const startDate = new Date(week_start);
    const endDate = new Date(week_end);

    const [waterData, exerciseStats, sleepStats, streakData] = await Promise.all([
      getWaterIntakeWeekly({ userId: req.user.id, startDate: week_start, endDate: week_end }),
      getExerciseStats({ userId: req.user.id, fromDate: startDate, toDate: endDate }),
      getAverageStats({ userId: req.user.id, days: 7 }),
      getStreak({ userId: req.user.id }),
    ]);

    const waterMap = {};
    waterData.forEach((row) => {
      waterMap[row.date] = Number(row.total_ml);
    });

    const dates = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      dates.push(formatDate(d));
    }

    const waterDailyData = dates.map((date) => ({
      date,
      total_ml: waterMap[date] || 0,
    }));

    const avgWater = waterDailyData.reduce((sum, d) => sum + d.total_ml, 0) / 7;

    let totalExerciseMinutes = 0;
    let totalExerciseCalories = 0;
    const exerciseByType = {};

    exerciseStats.forEach((row) => {
      const minutes = Number(row.total_minutes);
      const calories = Number(row.total_calories);
      totalExerciseMinutes += minutes;
      totalExerciseCalories += calories;
      exerciseByType[row.type] = { minutes, calories };
    });

    const avgSleepHours = sleepStats.length > 0 && sleepStats[0].avg_duration 
      ? Number(sleepStats[0].avg_duration) 
      : 0;

    const reportData = {
      water: {
        daily_data: waterDailyData,
        avg_ml: Math.round(avgWater),
      },
      exercise: {
        total_minutes: totalExerciseMinutes,
        total_calories: totalExerciseCalories,
        sessions: exerciseStats.reduce((sum, row) => sum + Number(row.total_sessions), 0),
        streak: streakData?.current_streak || 0,
        by_type: exerciseByType,
      },
      sleep: {
        avg_hours: Number(avgSleepHours.toFixed(1)),
      },
      nutrition: {
        avg_calories: 0,
      },
    };

    const insights = generateWeeklyInsights(reportData);

    return res.json({
      summary: {
        week_start,
        week_end,
        total_exercise_minutes: totalExerciseMinutes,
        avg_sleep_hours: reportData.sleep.avg_hours,
        avg_water_ml: reportData.water.avg_ml,
        avg_calories: reportData.nutrition.avg_calories,
      },
      water: reportData.water,
      exercise: reportData.exercise,
      sleep: reportData.sleep,
      insights,
    });
  } catch (err) {
    console.error('Get weekly report error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMonthlyReport = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonth();
    
    const { month_start, month_end } = calculateMonthDates(month);
    
    const startDate = new Date(month_start);
    const endDate = new Date(month_end);

    const [exerciseStats, bmiStats] = await Promise.all([
      getExerciseStats({ userId: req.user.id, fromDate: startDate, toDate: endDate }),
      getHealthStatsByUser(req.user.id),
    ]);

    let totalExerciseMinutes = 0;
    let totalExerciseCalories = 0;

    exerciseStats.forEach((row) => {
      totalExerciseMinutes += Number(row.total_minutes);
      totalExerciseCalories += Number(row.total_calories);
    });

    const monthBmiStats = bmiStats.filter((stat) => {
      const statDate = new Date(stat.recorded_at);
      return statDate >= startDate && statDate <= endDate;
    });

    const bmiTrend = monthBmiStats.length > 1
      ? Number(monthBmiStats[0].bmi) - Number(monthBmiStats[monthBmiStats.length - 1].bmi)
      : 0;

    return res.json({
      summary: {
        month_start,
        month_end,
        total_exercise_minutes: totalExerciseMinutes,
        total_exercise_calories: totalExerciseCalories,
        bmi_change: Number(bmiTrend.toFixed(2)),
      },
      trends: {
        bmi_trend: bmiTrend > 0 ? 'decreasing' : bmiTrend < 0 ? 'increasing' : 'stable',
        exercise_trend: totalExerciseMinutes > 0 ? 'active' : 'inactive',
      },
      insights: [
        {
          type: 'info',
          category: 'general',
          message: `Bạn đã hoàn thành ${totalExerciseMinutes} phút tập luyện trong tháng`,
        },
      ],
    });
  } catch (err) {
    console.error('Get monthly report error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const getMonday = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return formatDate(d);
};

const getCurrentMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};
