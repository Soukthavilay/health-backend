const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const getLocalParts = (date, timeZone) => {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = dtf.formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));

  const localDate = `${map.year}-${map.month}-${map.day}`;
  const localTime = `${map.hour}:${map.minute}`;
  const weekday = map.weekday;

  return { localDate, localTime, weekday };
};

export const normalizeWeekdayShort = (weekdayShort) => {
  // Intl weekday 'Mon'..'Sun' in en-US, but keep safe mapping
  if (!weekdayShort) return null;
  const w = weekdayShort.slice(0, 3);
  return DAY_NAMES.includes(w) ? w : null;
};
