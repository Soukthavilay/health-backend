const CALORIE_RATES = {
  running: 10,
  walking: 4,
  gym: 7,
  yoga: 3,
  swimming: 9,
  cycling: 8,
  other: 5,
};

export const calculateCalories = (type, durationMin) => {
  const rate = CALORIE_RATES[type] || 5;
  return Math.round(rate * durationMin);
};

export const calculateStreak = (lastExerciseDate, newExerciseDate) => {
  if (!lastExerciseDate) {
    return { currentStreak: 1, shouldUpdate: true };
  }

  const lastDate = new Date(lastExerciseDate);
  const newDate = new Date(newExerciseDate);
  
  lastDate.setHours(0, 0, 0, 0);
  newDate.setHours(0, 0, 0, 0);

  const diffTime = newDate - lastDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return { currentStreak: null, shouldUpdate: false };
  } else if (diffDays === 1) {
    return { currentStreak: 'increment', shouldUpdate: true };
  } else {
    return { currentStreak: 1, shouldUpdate: true };
  }
};
