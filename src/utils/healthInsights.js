export const getBmiCategory = (bmi) => {
  if (!Number.isFinite(bmi)) return null;
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

export const getHealthAdvice = ({ bmi, age }) => {
  const category = getBmiCategory(bmi);
  if (!category) return { category: null, advice: null };

  const adviceByCategory = {
    underweight: 'Bạn đang thiếu cân. Nên tăng cường dinh dưỡng, ngủ đủ giấc và tập luyện nhẹ nhàng.',
    normal: 'Chỉ số BMI bình thường. Hãy duy trì chế độ ăn cân bằng và vận động đều đặn.',
    overweight: 'Bạn đang thừa cân. Nên tăng vận động và điều chỉnh khẩu phần ăn để kiểm soát cân nặng.',
    obese: 'Bạn đang ở mức béo phì. Nên có kế hoạch giảm cân và cân nhắc tham khảo ý kiến chuyên gia.',
  };

  let advice = adviceByCategory[category];
  if (Number.isFinite(age) && age >= 60) {
    advice += ' Với người lớn tuổi, ưu tiên vận động an toàn (đi bộ, giãn cơ) và theo dõi huyết áp/đường huyết.';
  }

  return { category, advice };
};
