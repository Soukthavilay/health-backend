export const analyzeSymptoms = (symptoms, durationDays, severity) => {
  const conditions = [];
  
  const symptomNames = symptoms.map(s => s.toLowerCase());
  
  if (symptomNames.includes('sốt') && symptomNames.includes('ho')) {
    conditions.push({
      name: 'Cảm cúm',
      probability: 'high',
      advice: 'Nghỉ ngơi, uống nhiều nước, theo dõi thân nhiệt. Nếu sốt trên 38.5°C hoặc kéo dài >3 ngày, hãy đến khám bác sĩ.',
    });
  }
  
  if (symptomNames.includes('đau đầu') && severity === 'severe') {
    conditions.push({
      name: 'Đau đầu migraine',
      probability: 'medium',
      advice: 'Nghỉ ngơi trong phòng tối, tránh ánh sáng mạnh. Nếu đau dữ dội hoặc kèm buồn nôn, hãy đến khám ngay.',
    });
  }
  
  if (symptomNames.includes('đau bụng') && symptomNames.includes('tiêu chảy')) {
    conditions.push({
      name: 'Rối loạn tiêu hóa',
      probability: 'high',
      advice: 'Uống nhiều nước, ăn nhẹ. Nếu kéo dài >2 ngày hoặc có máu trong phân, hãy đến khám bác sĩ.',
    });
  }
  
  if (symptomNames.includes('đau ngực')) {
    conditions.push({
      name: 'Cần khám ngay',
      probability: 'high',
      advice: 'Đau ngực có thể là dấu hiệu nghiêm trọng. Hãy đến cơ sở y tế ngay lập tức.',
    });
  }
  
  if (symptomNames.includes('khó thở')) {
    conditions.push({
      name: 'Vấn đề hô hấp',
      probability: 'high',
      advice: 'Khó thở cần được khám ngay. Hãy đến cơ sở y tế hoặc gọi cấp cứu.',
    });
  }
  
  if (symptomNames.includes('mệt mỏi') && durationDays > 7) {
    conditions.push({
      name: 'Mệt mỏi kéo dài',
      probability: 'medium',
      advice: 'Nghỉ ngơi đầy đủ, ăn uống cân bằng. Nếu kéo dài >2 tuần, nên khám để kiểm tra sức khỏe tổng quát.',
    });
  }
  
  if (conditions.length === 0) {
    conditions.push({
      name: 'Không xác định',
      probability: 'unknown',
      advice: 'Triệu chứng chưa rõ ràng. Nên theo dõi thêm hoặc tham khảo ý kiến bác sĩ.',
    });
  }
  
  return {
    conditions,
    disclaimer: 'Đây chỉ là thông tin tham khảo, không thay thế chẩn đoán y khoa. Vui lòng đến cơ sở y tế để được khám và điều trị chính xác.',
  };
};
