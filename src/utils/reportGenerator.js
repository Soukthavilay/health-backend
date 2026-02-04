import { formatDate } from './dateHelpers.js';

export const generateWeeklyInsights = (data) => {
  const insights = [];
  
  if (data.exercise && data.exercise.total_minutes < 150) {
    insights.push({
      type: 'warning',
      category: 'exercise',
      message: 'Bạn chưa đạt 150 phút vận động/tuần theo khuyến nghị WHO',
    });
  } else if (data.exercise && data.exercise.total_minutes >= 150) {
    insights.push({
      type: 'success',
      category: 'exercise',
      message: `Tuyệt vời! Bạn đã tập ${data.exercise.total_minutes} phút trong tuần`,
    });
  }
  
  if (data.sleep && data.sleep.avg_hours < 7) {
    insights.push({
      type: 'warning',
      category: 'sleep',
      message: 'Giấc ngủ trung bình dưới 7 giờ, cần cải thiện chất lượng ngủ',
    });
  } else if (data.sleep && data.sleep.avg_hours >= 7) {
    insights.push({
      type: 'success',
      category: 'sleep',
      message: `Giấc ngủ tốt với trung bình ${data.sleep.avg_hours.toFixed(1)} giờ/đêm`,
    });
  }
  
  if (data.water && data.water.avg_ml < 1500) {
    insights.push({
      type: 'warning',
      category: 'water',
      message: 'Lượng nước uống chưa đủ, nên uống ít nhất 2L/ngày',
    });
  } else if (data.water && data.water.avg_ml >= 2000) {
    insights.push({
      type: 'success',
      category: 'water',
      message: 'Bạn đã duy trì uống đủ nước mỗi ngày',
    });
  }
  
  if (data.exercise && data.exercise.streak >= 5) {
    insights.push({
      type: 'success',
      category: 'exercise',
      message: `Chuỗi tập luyện ${data.exercise.streak} ngày liên tiếp! Hãy tiếp tục phát huy`,
    });
  }
  
  if (data.nutrition && data.nutrition.avg_calories > 0) {
    if (data.nutrition.avg_calories < 1200) {
      insights.push({
        type: 'warning',
        category: 'nutrition',
        message: 'Lượng calo trung bình thấp, cần đảm bảo dinh dưỡng đầy đủ',
      });
    } else if (data.nutrition.avg_calories > 2500) {
      insights.push({
        type: 'info',
        category: 'nutrition',
        message: 'Lượng calo trung bình cao, cân nhắc điều chỉnh nếu muốn giảm cân',
      });
    }
  }
  
  if (insights.length === 0) {
    insights.push({
      type: 'info',
      category: 'general',
      message: 'Hãy tiếp tục theo dõi sức khỏe đều đặn để nhận được nhiều insights hơn',
    });
  }
  
  return insights;
};

export const calculateWeekDates = (weekStart) => {
  const start = new Date(weekStart);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  
  return {
    week_start: formatDate(start),
    week_end: formatDate(end),
  };
};

export const calculateMonthDates = (month) => {
  const [year, monthNum] = month.split('-').map(Number);
  const start = new Date(year, monthNum - 1, 1);
  const end = new Date(year, monthNum, 0);
  
  return {
    month_start: formatDate(start),
    month_end: formatDate(end),
  };
};
