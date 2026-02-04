export const predictNextPeriod = (periodLogs) => {
  if (periodLogs.length < 2) {
    return null;
  }
  
  const cycleLengths = [];
  for (let i = 1; i < periodLogs.length; i++) {
    const prevStart = new Date(periodLogs[i - 1].start_date);
    const currStart = new Date(periodLogs[i].start_date);
    const diff = Math.floor((currStart - prevStart) / (1000 * 60 * 60 * 24));
    cycleLengths.push(diff);
  }
  
  const avgCycleLength = Math.round(
    cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length
  );
  
  const lastPeriod = periodLogs[periodLogs.length - 1];
  const lastStart = new Date(lastPeriod.start_date);
  const nextStart = new Date(lastStart);
  nextStart.setDate(nextStart.getDate() + avgCycleLength);
  
  const nextEnd = new Date(nextStart);
  nextEnd.setDate(nextEnd.getDate() + 5);
  
  const fertileStart = new Date(lastStart);
  fertileStart.setDate(fertileStart.getDate() + avgCycleLength + 10);
  
  const fertileEnd = new Date(lastStart);
  fertileEnd.setDate(fertileEnd.getDate() + avgCycleLength + 17);
  
  return {
    next_period_start: nextStart.toISOString().split('T')[0],
    next_period_end: nextEnd.toISOString().split('T')[0],
    fertile_window_start: fertileStart.toISOString().split('T')[0],
    fertile_window_end: fertileEnd.toISOString().split('T')[0],
    avg_cycle_length: avgCycleLength,
  };
};
