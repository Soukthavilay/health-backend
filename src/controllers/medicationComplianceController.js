import {
  markReminderDone,
  getComplianceHistory,
  getComplianceStats,
  getMedicineReminders,
} from '../models/medicationComplianceModel.js';
import { getReminderById } from '../models/reminderModel.js';
import { getDateRange } from '../utils/dateHelpers.js';

export const markDone = async (req, res) => {
  try {
    const reminderId = Number(req.params.id);
    const { done_at } = req.body;

    if (isNaN(reminderId)) {
      return res.status(400).json({ message: 'Invalid reminder ID' });
    }

    const reminder = await getReminderById({ userId: req.user.id, id: reminderId });

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    if (reminder.type !== 'medicine') {
      return res.status(400).json({ message: 'This endpoint is only for medicine reminders' });
    }

    const doneAtDate = done_at ? new Date(done_at) : new Date();

    if (doneAtDate > new Date()) {
      return res.status(400).json({ message: 'done_at cannot be in the future' });
    }

    const compliance = await markReminderDone({
      reminderId,
      userId: req.user.id,
      doneAt: doneAtDate,
    });

    return res.status(201).json(compliance);
  } catch (err) {
    console.error('Mark medication done error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getComplianceHistoryController = async (req, res) => {
  try {
    const reminderId = Number(req.params.id);

    if (isNaN(reminderId)) {
      return res.status(400).json({ message: 'Invalid reminder ID' });
    }

    const reminder = await getReminderById({ userId: req.user.id, id: reminderId });

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    const { from, to } = getDateRange(req.query.from, req.query.to);

    const history = await getComplianceHistory({
      reminderId,
      userId: req.user.id,
      fromDate: from,
      toDate: to,
    });

    return res.json(history);
  } catch (err) {
    console.error('Get compliance history error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getComplianceStatsController = async (req, res) => {
  try {
    const { from, to } = getDateRange(req.query.from, req.query.to);

    const stats = await getComplianceStats({
      userId: req.user.id,
      fromDate: from,
      toDate: to,
    });

    const reminders = await getMedicineReminders({ userId: req.user.id });

    const totalExpected = calculateExpectedDoses(reminders, from, to);
    const totalDone = Number(stats.total_done) || 0;
    const percentage = totalExpected > 0 ? ((totalDone / totalExpected) * 100).toFixed(2) : 0;

    return res.json({
      total_expected: totalExpected,
      total_done: totalDone,
      percentage: Number(percentage),
    });
  } catch (err) {
    console.error('Get compliance stats error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const calculateExpectedDoses = (reminders, fromDate, toDate) => {
  let totalExpected = 0;

  const from = new Date(fromDate);
  const to = new Date(toDate);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  reminders.forEach((reminder) => {
    const daysOfWeek = reminder.days_of_week.split(',').map((d) => d.trim());
    const daysSet = new Set(daysOfWeek);

    let currentDate = new Date(from);
    while (currentDate <= to) {
      const dayName = dayNames[currentDate.getDay()];
      if (daysSet.has(dayName)) {
        totalExpected++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  return totalExpected;
};
