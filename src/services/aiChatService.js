const SUGGESTION_PROMPTS = [
  { text: 'Làm sao để giảm cân hiệu quả?', category: 'weight' },
  { text: 'Tôi nên tập thể dục bao nhiêu lần/tuần?', category: 'exercise' },
  { text: 'Chế độ ăn nào tốt cho người BMI cao?', category: 'nutrition' },
  { text: 'Làm thế nào để cải thiện giấc ngủ?', category: 'sleep' },
  { text: 'Tôi nên uống bao nhiêu nước mỗi ngày?', category: 'water' },
  { text: 'Phân tích dữ liệu sức khỏe của tôi', category: 'analysis' },
];

export const getSuggestions = () => {
  return SUGGESTION_PROMPTS;
};

export const generateResponse = async (message, userContext) => {
  const responses = {
    'giảm cân': 'Để giảm cân hiệu quả, bạn nên kết hợp chế độ ăn cân bằng với vận động đều đặn. Dựa vào BMI hiện tại của bạn, tôi khuyên bạn nên tập 30-45 phút mỗi ngày, 5 ngày/tuần. Hãy bắt đầu với các bài tập nhẹ như đi bộ nhanh hoặc yoga.',
    'tập thể dục': 'Theo khuyến nghị của WHO, người trưởng thành nên tập ít nhất 150 phút vận động cường độ vừa phải mỗi tuần, tương đương 30 phút/ngày, 5 ngày/tuần. Bạn có thể chia nhỏ thành các buổi tập 10-15 phút nếu bận rộn.',
    'chế độ ăn': 'Với BMI cao, bạn nên tập trung vào chế độ ăn giàu rau xanh, trái cây, protein nạc và ngũ cốc nguyên hạt. Hạn chế đường, muối và thực phẩm chế biến sẵn. Ăn nhiều bữa nhỏ trong ngày thay vì 1-2 bữa lớn.',
    'giấc ngủ': 'Để cải thiện giấc ngủ, hãy duy trì lịch ngủ đều đặn, tránh caffeine sau 2h chiều, tạo môi trường ngủ thoải mái (tối, mát, yên tĩnh), và tránh sử dụng điện thoại trước khi ngủ 30 phút.',
    'uống nước': 'Người trưởng thành nên uống khoảng 2-2.5 lít nước mỗi ngày. Tuy nhiên, nhu cầu có thể tăng lên nếu bạn tập luyện nhiều hoặc thời tiết nóng. Hãy theo dõi màu nước tiểu - màu vàng nhạt là dấu hiệu đủ nước.',
    'phân tích': `Dựa trên dữ liệu của bạn:\n- BMI: ${userContext.bmi || 'Chưa có dữ liệu'}\n- Tuổi: ${userContext.age || 'Chưa có dữ liệu'}\n\nBạn nên tiếp tục theo dõi đều đặn và duy trì lối sống lành mạnh. Hãy đặt mục tiêu cụ thể và theo dõi tiến độ hàng tuần.`,
  };
  
  const lowerMessage = message.toLowerCase();
  
  for (const [key, response] of Object.entries(responses)) {
    if (lowerMessage.includes(key)) {
      return response;
    }
  }
  
  return 'Cảm ơn bạn đã hỏi! Tôi là trợ lý sức khỏe AI. Tôi có thể giúp bạn về các chủ đề: giảm cân, tập thể dục, chế độ ăn, giấc ngủ, uống nước. Bạn muốn biết thêm về chủ đề nào?';
};
