import { calculateBMI } from '../utils/bmi.js';
import { createHealthStat, getHealthStatsByUser } from '../models/healthStatModel.js';
import { getProfileByUserId } from '../models/profileModel.js';
import { getHealthAdvice } from '../utils/healthInsights.js';

export const addHealthStat = async (req, res) => {
  try {
    const { height, weight } = req.body;
    if (!height || !weight) {
      return res.status(400).json({ message: 'height and weight are required' });
    }
    const bmi = calculateBMI(Number(height), Number(weight));
    const stat = await createHealthStat({
      userId: req.user.id,
      height: Number(height),
      weight: Number(weight),
      bmi,
    });

    const profile = await getProfileByUserId(req.user.id);
    const insights = getHealthAdvice({ bmi, age: profile?.age });

    return res.status(201).json({ ...stat, recorded_at: new Date().toISOString(), insights });
  } catch (err) {
    console.error('Add health stat error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getHealthStats = async (req, res) => {
  try {
    const stats = await getHealthStatsByUser(req.user.id);
    const profile = await getProfileByUserId(req.user.id);
    const age = profile?.age;
    const enriched = stats.map((s) => ({
      ...s,
      insights: getHealthAdvice({ bmi: Number(s.bmi), age }),
    }));
    return res.json(enriched);
  } catch (err) {
    console.error('Get health stats error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
