import { createPeriodLog, getPeriodLogs, getPrediction, savePrediction } from '../models/periodModel.js';
import { predictNextPeriod } from '../services/periodPredictor.js';

export const logPeriod = async (req, res) => {
  try {
    const { start_date, end_date, symptoms, flow_level, notes } = req.body;

    if (!start_date) {
      return res.status(400).json({ message: 'start_date is required' });
    }

    const startDate = new Date(start_date);
    if (isNaN(startDate.getTime())) {
      return res.status(400).json({ message: 'Invalid start_date format' });
    }

    if (startDate > new Date()) {
      return res.status(400).json({ message: 'start_date cannot be in the future' });
    }

    let endDate = null;
    if (end_date) {
      endDate = new Date(end_date);
      if (isNaN(endDate.getTime())) {
        return res.status(400).json({ message: 'Invalid end_date format' });
      }
      if (endDate < startDate) {
        return res.status(400).json({ message: 'end_date must be after start_date' });
      }
    }

    const periodLog = await createPeriodLog({
      userId: req.user.id,
      startDate: start_date,
      endDate: end_date || null,
      symptoms: symptoms || null,
      flowLevel: flow_level || null,
      notes: notes || null,
    });

    const allLogs = await getPeriodLogs({ userId: req.user.id });
    if (allLogs.length >= 2) {
      const prediction = predictNextPeriod(allLogs);
      if (prediction) {
        await savePrediction({ userId: req.user.id, prediction });
      }
    }

    return res.status(201).json(periodLog);
  } catch (err) {
    console.error('Log period error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getPeriodLogsController = async (req, res) => {
  try {
    const logs = await getPeriodLogs({ userId: req.user.id });
    return res.json(logs);
  } catch (err) {
    console.error('Get period logs error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getPredictionsController = async (req, res) => {
  try {
    let prediction = await getPrediction({ userId: req.user.id });

    if (!prediction) {
      const logs = await getPeriodLogs({ userId: req.user.id });
      if (logs.length >= 2) {
        const newPrediction = predictNextPeriod(logs);
        if (newPrediction) {
          await savePrediction({ userId: req.user.id, prediction: newPrediction });
          prediction = await getPrediction({ userId: req.user.id });
        }
      }
    }

    if (!prediction) {
      return res.json({
        message: 'Cần ít nhất 2 chu kỳ để dự đoán',
        next_period_start: null,
        next_period_end: null,
        fertile_window_start: null,
        fertile_window_end: null,
      });
    }

    return res.json({
      next_period_start: prediction.next_period_start,
      next_period_end: prediction.next_period_end,
      fertile_window_start: prediction.fertile_window_start,
      fertile_window_end: prediction.fertile_window_end,
      avg_cycle_length: prediction.avg_cycle_length,
    });
  } catch (err) {
    console.error('Get predictions error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
