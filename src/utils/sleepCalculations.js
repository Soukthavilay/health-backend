export const calculateDuration = (sleepTime, wakeTime) => {
  const sleep = new Date(sleepTime);
  const wake = new Date(wakeTime);
  
  let diffMs = wake - sleep;
  
  if (diffMs < 0) {
    diffMs += 24 * 60 * 60 * 1000;
  }
  
  const hours = diffMs / (1000 * 60 * 60);
  return Number(hours.toFixed(2));
};

export const getAverageTime = (times) => {
  if (!times || times.length === 0) return null;
  
  const totalMinutes = times.reduce((sum, time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return sum + (hours * 60 + minutes);
  }, 0);
  
  const avgMinutes = Math.round(totalMinutes / times.length);
  const hours = Math.floor(avgMinutes / 60);
  const minutes = avgMinutes % 60;
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export const getQualityDistribution = (logs) => {
  const distribution = {
    poor: 0,
    fair: 0,
    good: 0,
    excellent: 0,
  };
  
  logs.forEach((log) => {
    if (log.quality && distribution.hasOwnProperty(log.quality)) {
      distribution[log.quality]++;
    }
  });
  
  return distribution;
};

export const extractTimeFromDatetime = (datetime) => {
  const date = new Date(datetime);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};
