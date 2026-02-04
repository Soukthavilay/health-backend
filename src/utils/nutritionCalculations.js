export const calculateNutrition = (food, grams) => {
  if (!food || !grams) return null;
  
  const factor = grams / 100;
  
  return {
    calories: Math.round(food.calories_per_100g * factor),
    protein: food.protein_g ? Number((food.protein_g * factor).toFixed(2)) : 0,
    carbs: food.carbs_g ? Number((food.carbs_g * factor).toFixed(2)) : 0,
    fat: food.fat_g ? Number((food.fat_g * factor).toFixed(2)) : 0,
  };
};

export const aggregateMealNutrition = (meals) => {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };
  
  meals.forEach((meal) => {
    totals.calories += Number(meal.calculated_calories) || 0;
    totals.protein += Number(meal.calculated_protein) || 0;
    totals.carbs += Number(meal.calculated_carbs) || 0;
    totals.fat += Number(meal.calculated_fat) || 0;
  });
  
  return {
    total_calories: totals.calories,
    protein_g: Number(totals.protein.toFixed(2)),
    carbs_g: Number(totals.carbs.toFixed(2)),
    fat_g: Number(totals.fat.toFixed(2)),
  };
};
