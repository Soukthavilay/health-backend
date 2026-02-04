import { getProfileByUserId, upsertProfile } from '../models/profileModel.js';

export const getProfile = async (req, res) => {
  try {
    const profile = await getProfileByUserId(req.user.id);
    return res.json(profile);
  } catch (err) {
    console.error('Get profile error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const upsertMyProfile = async (req, res) => {
  try {
    const { full_name, birthdate, age, height_cm, weight_kg, daily_water_goal_ml, daily_calorie_goal } = req.body;

    if (!full_name) {
      return res.status(400).json({ message: 'full_name is required' });
    }

    const profile = await upsertProfile({
      userId: req.user.id,
      fullName: String(full_name),
      birthdate: birthdate ? String(birthdate) : null,
      age: age === undefined || age === null || age === '' ? null : Number(age),
      heightCm: height_cm === undefined || height_cm === null || height_cm === '' ? null : Number(height_cm),
      weightKg: weight_kg === undefined || weight_kg === null || weight_kg === '' ? null : Number(weight_kg),
      dailyWaterGoalMl: daily_water_goal_ml === undefined || daily_water_goal_ml === null || daily_water_goal_ml === '' ? null : Number(daily_water_goal_ml),
      dailyCalorieGoal: daily_calorie_goal === undefined || daily_calorie_goal === null || daily_calorie_goal === '' ? null : Number(daily_calorie_goal),
    });

    return res.json(profile);
  } catch (err) {
    console.error('Upsert profile error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
