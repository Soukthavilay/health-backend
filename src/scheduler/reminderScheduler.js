import cron from 'node-cron';
import { listEnabledReminders, createReminderLog } from '../models/reminderModel.js';
import { listEnabledTokensForUser } from '../models/deviceTokenModel.js';
import { getLocalParts, normalizeWeekdayShort } from '../utils/time.js';
import { sendExpoPushNotifications } from '../utils/expoPush.js';

const shouldFireToday = (daysOfWeek, weekday) => {
  const normalized = normalizeWeekdayShort(weekday);
  if (!normalized) return false;
  const set = new Set(String(daysOfWeek).split(',').map((s) => s.trim()));
  return set.has(normalized);
};

const buildMessage = (reminder) => {
  const titleByType = {
    medicine: 'Nhắc uống thuốc',
    water: 'Nhắc uống nước',
    exercise: 'Nhắc vận động',
  };

  return {
    title: reminder.title || titleByType[reminder.type] || 'Nhắc nhở sức khỏe',
    body: reminder.message || 'Đến giờ thực hiện thói quen sức khỏe của bạn',
  };
};

export const runOnce = async () => {
  const now = new Date();
  const reminders = await listEnabledReminders();

  for (const reminder of reminders) {
    try {
      const { localDate, localTime, weekday } = getLocalParts(now, reminder.timezone);
      if (!shouldFireToday(reminder.days_of_week, weekday)) continue;

      const hhmm = String(reminder.time_of_day).slice(0, 5);
      if (hhmm !== localTime) continue;

      const tokens = await listEnabledTokensForUser(reminder.user_id);
      if (!tokens.length) {
        await createReminderLog({
          reminderId: reminder.id,
          userId: reminder.user_id,
          timezone: reminder.timezone,
          localDate,
          localTime,
          status: 'skipped',
          errorMessage: 'No enabled device tokens',
        });
        continue;
      }

      const msg = buildMessage(reminder);
      const payload = tokens.map((to) => ({
        to,
        sound: 'default',
        title: msg.title,
        body: msg.body,
        data: { reminderId: reminder.id, type: reminder.type },
      }));

      const result = await sendExpoPushNotifications(payload);
      await createReminderLog({
        reminderId: reminder.id,
        userId: reminder.user_id,
        timezone: reminder.timezone,
        localDate,
        localTime,
        status: 'sent',
        errorMessage: null,
      });

      // Optional: basic debug
      if (process.env.DEBUG_REMINDERS === '1') {
        console.log('Reminder sent', { reminderId: reminder.id, localDate, localTime, result });
      }
    } catch (err) {
      const now2 = new Date();
      const { localDate, localTime } = getLocalParts(now2, reminder.timezone);
      await createReminderLog({
        reminderId: reminder.id,
        userId: reminder.user_id,
        timezone: reminder.timezone,
        localDate,
        localTime,
        status: 'failed',
        errorMessage: err?.message || String(err),
      });
    }
  }
};

export const startReminderScheduler = () => {
  // Every minute
  cron.schedule('* * * * *', () => {
    runOnce().catch((err) => console.error('Reminder scheduler error', err));
  });

  if (process.env.DEBUG_REMINDERS === '1') {
    console.log('Reminder scheduler started');
  }
};
