import {
  createSleepLog,
  getSleepLogs,
  deleteSleepLog,
  getAverageStats,
} from '../models/sleepModel.js';
import {
  calculateDuration,
  getAverageTime,
  getQualityDistribution,
  extractTimeFromDatetime,
} from '../utils/sleepCalculations.js';
import { getDateRange } from '../utils/dateHelpers.js';

const VALID_QUALITIES = ['poor', 'fair', 'good', 'excellent'];

export const logSleep = async (req, res) => {
  try {
    const { sleep_time, wake_time, quality, notes } = req.body;

    if (!sleep_time || !wake_time) {
      return res.status(400).json({ message: 'sleep_time and wake_time are required' });
    }

    const sleepDate = new Date(sleep_time);
    const wakeDate = new Date(wake_time);

    if (isNaN(sleepDate.getTime()) || isNaN(wakeDate.getTime())) {
      return res.status(400).json({ message: 'Invalid datetime format' });
    }

    if (quality && !VALID_QUALITIES.includes(quality)) {
      return res.status(400).json({ message: 'quality must be one of: ' + VALID_QUALITIES.join(', ') });
    }

    const durationHours = calculateDuration(sleepDate, wakeDate);

    if (durationHours < 0.5 || durationHours > 24) {
      return res.status(400).json({ message: 'duration must be between 0.5 and 24 hours' });
    }

    const sleepLog = await createSleepLog({
      userId: req.user.id,
      sleepTime: sleepDate,
      wakeTime: wakeDate,
      durationHours,
      quality,
      notes,
    });

    return res.status(201).json(sleepLog);
  } catch (err) {
    console.error('Log sleep error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getSleepLogsController = async (req, res) => {
  try {
    const { from, to } = getDateRange(req.query.from, req.query.to);

    const logs = await getSleepLogs({
      userId: req.user.id,
      fromDate: from,
      toDate: to,
    });

    return res.json(logs);
  } catch (err) {
    console.error('Get sleep logs error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getSleepAverageController = async (req, res) => {
  try {
    const logs = await getAverageStats({
      userId: req.user.id,
      days: 7,
    });

    if (logs.length === 0) {
      return res.json({
        avg_duration_hours: 0,
        avg_sleep_time: null,
        avg_wake_time: null,
        quality_distribution: {
          poor: 0,
          fair: 0,
          good: 0,
          excellent: 0,
        },
      });
    }

    const avgDuration = logs[0].avg_duration ? Number(logs[0].avg_duration).toFixed(2) : 0;

    const sleepTimes = logs.map((log) => extractTimeFromDatetime(log.sleep_time)).filter(Boolean);
    const wakeTimes = logs.map((log) => extractTimeFromDatetime(log.wake_time)).filter(Boolean);

    const avgSleepTime = getAverageTime(sleepTimes);
    const avgWakeTime = getAverageTime(wakeTimes);

    const qualityDistribution = getQualityDistribution(logs);

    return res.json({
      avg_duration_hours: Number(avgDuration),
      avg_sleep_time: avgSleepTime,
      avg_wake_time: avgWakeTime,
      quality_distribution: qualityDistribution,
    });
  } catch (err) {
    console.error('Get sleep average error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteSleepLogController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const deleted = await deleteSleepLog({
      userId: req.user.id,
      id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Sleep log not found' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error('Delete sleep log error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
