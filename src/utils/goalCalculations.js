export const calculateProgressPercent = (currentValue, targetValue, goalType) => {
  if (!targetValue || targetValue === 0) return 0;
  
  if (goalType === 'weight_loss') {
    return Math.min(100, Math.max(0, (currentValue / targetValue) * 100));
  }
  
  return Math.min(100, Math.max(0, (currentValue / targetValue) * 100));
};

export const getGoalUnit = (goalType) => {
  const units = {
    weight_loss: 'kg',
    weight_gain: 'kg',
    exercise_days: 'days',
    water_intake: 'ml',
    sleep_hours: 'hours',
    steps: 'steps',
  };
  return units[goalType] || '';
};

export const isGoalCompleted = (currentValue, targetValue, goalType) => {
  if (goalType === 'weight_loss') {
    return currentValue <= targetValue;
  }
  return currentValue >= targetValue;
};
