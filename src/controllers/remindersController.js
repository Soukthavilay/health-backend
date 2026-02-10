import {
  createReminder,
  deleteReminder,
  getReminderById,
  listReminders,
  updateReminder,
} from '../models/reminderModel.js';

const normalizeDaysOfWeek = (value) => {
  if (!value) return null;
  const raw = Array.isArray(value) ? value.join(',') : String(value);
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowed = new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const lowerToCanonical = {
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
    sun: 'Sun',
  };

  const normalized = parts
    .map((p) => {
      if (allowed.has(p)) return p;
      const k = p.toLowerCase();
      return lowerToCanonical[k] || null;
    })
    .filter(Boolean);

  const unique = Array.from(new Set(normalized));
  return unique.length ? unique.join(',') : null;
};

const normalizeReminderType = (value) => {
  if (!value) return null;
  const t = String(value).trim();
  if (!t) return null;
  if (t === 'medication') return 'medicine';
  return t;
};

export const getMyReminders = async (req, res) => {
  try {
    const reminders = await listReminders(req.user.id);
    return res.json(reminders);
  } catch (err) {
    console.error('List reminders error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createMyReminder = async (req, res) => {
  try {
    const { type, title, message, time_of_day, days_of_week, timezone, enabled } = req.body;

    if (!type || !title || !time_of_day || !days_of_week || !timezone) {
      return res.status(400).json({
        message: 'type, title, time_of_day, days_of_week, timezone are required',
      });
    }

    const daysOfWeek = normalizeDaysOfWeek(days_of_week);
    if (!daysOfWeek) {
      return res.status(400).json({ message: 'days_of_week must include Mon..Sun' });
    }

    const normalizedType = normalizeReminderType(type);
    if (!normalizedType) {
      return res.status(400).json({ message: 'type is required' });
    }

    const reminder = await createReminder({
      userId: req.user.id,
      type: normalizedType,
      title: String(title),
      message: message ? String(message) : null,
      timeOfDay: String(time_of_day),
      daysOfWeek,
      timezone: String(timezone),
      enabled: enabled === undefined ? true : !!enabled,
    });

    return res.status(201).json(reminder);
  } catch (err) {
    console.error('Create reminder error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMyReminder = async (req, res) => {
  try {
    const reminder = await getReminderById({ userId: req.user.id, id: Number(req.params.id) });
    if (!reminder) return res.status(404).json({ message: 'Not found' });
    return res.json(reminder);
  } catch (err) {
    console.error('Get reminder error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateMyReminder = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const patch = {};

    if (req.body.type !== undefined) patch.type = normalizeReminderType(req.body.type);
    if (req.body.title !== undefined) patch.title = String(req.body.title);
    if (req.body.message !== undefined) patch.message = req.body.message ? String(req.body.message) : null;
    if (req.body.time_of_day !== undefined) patch.timeOfDay = String(req.body.time_of_day);
    if (req.body.days_of_week !== undefined) patch.daysOfWeek = normalizeDaysOfWeek(req.body.days_of_week);
    if (req.body.timezone !== undefined) patch.timezone = String(req.body.timezone);
    if (req.body.enabled !== undefined) patch.enabled = !!req.body.enabled;

    if (patch.daysOfWeek === null) {
      return res.status(400).json({ message: 'days_of_week must include Mon..Sun' });
    }

    const reminder = await updateReminder({ userId: req.user.id, id, patch });
    if (!reminder) return res.status(404).json({ message: 'Not found' });

    return res.json(reminder);
  } catch (err) {
    console.error('Update reminder error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteMyReminder = async (req, res) => {
  try {
    const ok = await deleteReminder({ userId: req.user.id, id: Number(req.params.id) });
    if (!ok) return res.status(404).json({ message: 'Not found' });
    return res.status(204).end();
  } catch (err) {
    console.error('Delete reminder error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
