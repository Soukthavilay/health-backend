const NORMAL_RANGES = {
  heart_rate: { min: 60, max: 100, unit: 'bpm' },
  blood_pressure: {
    systolic: { min: 90, max: 120 },
    diastolic: { min: 60, max: 80 },
    unit: 'mmHg',
  },
  spo2: { min: 95, max: 100, unit: '%' },
  temperature: { min: 36.1, max: 37.2, unit: '°C' },
  blood_sugar: {
    fasting: { min: 70, max: 100 },
    postprandial: { min: 70, max: 140 },
    unit: 'mg/dL',
  },
};

export const analyzeVital = (type, value, value2) => {
  const range = NORMAL_RANGES[type];
  
  if (!range) {
    return { status: 'unknown', message: 'Không xác định được phạm vi bình thường' };
  }
  
  if (type === 'blood_pressure') {
    const systolicStatus = value < range.systolic.min ? 'low' : value > range.systolic.max ? 'high' : 'normal';
    const diastolicStatus = value2 < range.diastolic.min ? 'low' : value2 > range.diastolic.max ? 'high' : 'normal';
    
    return {
      status: systolicStatus === 'normal' && diastolicStatus === 'normal' ? 'normal' : 'abnormal',
      systolic_status: systolicStatus,
      diastolic_status: diastolicStatus,
      message: getBloodPressureMessage(systolicStatus, diastolicStatus),
    };
  }
  
  const status = value < range.min ? 'low' : value > range.max ? 'high' : 'normal';
  
  return {
    status,
    message: getVitalMessage(type, status),
  };
};

const getBloodPressureMessage = (systolicStatus, diastolicStatus) => {
  if (systolicStatus === 'normal' && diastolicStatus === 'normal') {
    return 'Huyết áp bình thường';
  }
  if (systolicStatus === 'high' || diastolicStatus === 'high') {
    return 'Huyết áp cao. Nên theo dõi thường xuyên và tham khảo bác sĩ nếu kéo dài.';
  }
  if (systolicStatus === 'low' || diastolicStatus === 'low') {
    return 'Huyết áp thấp. Nên nghỉ ngơi và bổ sung nước. Gặp bác sĩ nếu có triệu chứng chóng mặt.';
  }
  return 'Huyết áp bất thường';
};

const getVitalMessage = (type, status) => {
  if (status === 'normal') {
    const messages = {
      heart_rate: 'Nhịp tim bình thường',
      spo2: 'Nồng độ oxy máu bình thường',
      temperature: 'Thân nhiệt bình thường',
      blood_sugar: 'Đường huyết bình thường',
    };
    return messages[type] || 'Chỉ số bình thường';
  }
  
  if (status === 'high') {
    const messages = {
      heart_rate: 'Nhịp tim cao. Nên nghỉ ngơi và theo dõi. Gặp bác sĩ nếu kéo dài hoặc có triệu chứng khác.',
      spo2: 'Nồng độ oxy máu cao (hiếm gặp). Kiểm tra lại thiết bị đo.',
      temperature: 'Sốt. Uống nhiều nước, nghỉ ngơi. Gặp bác sĩ nếu sốt trên 38.5°C hoặc kéo dài >3 ngày.',
      blood_sugar: 'Đường huyết cao. Hạn chế đường, tăng vận động. Gặp bác sĩ để kiểm tra tiểu đường.',
    };
    return messages[type] || 'Chỉ số cao';
  }
  
  if (status === 'low') {
    const messages = {
      heart_rate: 'Nhịp tim chậm. Nếu không phải vận động viên, nên gặp bác sĩ để kiểm tra.',
      spo2: 'Nồng độ oxy máu thấp. Cần gặp bác sĩ ngay nếu có khó thở.',
      temperature: 'Thân nhiệt thấp. Giữ ấm cơ thể. Gặp bác sĩ nếu kéo dài.',
      blood_sugar: 'Đường huyết thấp. Ăn ngay thực phẩm có đường. Gặp bác sĩ nếu thường xuyên.',
    };
    return messages[type] || 'Chỉ số thấp';
  }
  
  return 'Chỉ số bất thường';
};

export const getVitalUnit = (type) => {
  return NORMAL_RANGES[type]?.unit || '';
};
