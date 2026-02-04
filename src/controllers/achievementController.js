import { getUserAchievements, getRecentUnlocked, getUserLevel, initializeUserLevel } from '../models/achievementModel.js';

export const getAchievements = async (req, res) => {
  try {
    const achievements = await getUserAchievements({ userId: req.user.id });
    
    const enriched = achievements.map((achievement) => ({
      id: achievement.id,
      name: achievement.name_vi || achievement.name,
      description: achievement.description_vi || achievement.description,
      icon: achievement.icon,
      category: achievement.category,
      points: achievement.points,
      rarity: achievement.rarity,
      unlocked: !!achievement.unlocked,
      unlocked_at: achievement.unlocked_at,
      progress: Number(achievement.progress) || 0,
    }));
    
    return res.json(enriched);
  } catch (err) {
    console.error('Get achievements error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getRecentAchievements = async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    
    const recent = await getRecentUnlocked({ userId: req.user.id, limit });
    
    const enriched = recent.map((achievement) => ({
      id: achievement.id,
      name: achievement.name_vi || achievement.name,
      description: achievement.description_vi || achievement.description,
      icon: achievement.icon,
      points: achievement.points,
      unlocked_at: achievement.unlocked_at,
    }));
    
    return res.json(enriched);
  } catch (err) {
    console.error('Get recent achievements error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getUserLevelController = async (req, res) => {
  try {
    let userLevel = await getUserLevel({ userId: req.user.id });
    
    if (!userLevel) {
      userLevel = await initializeUserLevel({ userId: req.user.id });
    }
    
    const nextLevelPoints = Math.pow(userLevel.level, 2) * 100;
    const currentLevelPoints = userLevel.total_points - (Math.pow(userLevel.level - 1, 2) * 100);
    
    return res.json({
      level: userLevel.level,
      total_points: userLevel.total_points,
      current_level_points: currentLevelPoints,
      next_level_points: nextLevelPoints,
    });
  } catch (err) {
    console.error('Get user level error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
