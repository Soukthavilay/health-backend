import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../../.env') });

const achievements = [
  {
    name: 'First Steps',
    name_vi: 'Bước đầu tiên',
    description: 'Complete your first exercise',
    description_vi: 'Hoàn thành buổi tập đầu tiên',
    icon: '🏃',
    category: 'exercise',
    trigger_type: 'total_exercises',
    trigger_condition: JSON.stringify({ count: 1 }),
    points: 10,
    rarity: 'common',
  },
  {
    name: 'Week Warrior',
    name_vi: 'Chiến binh tuần lễ',
    description: 'Exercise for 7 days straight',
    description_vi: 'Tập luyện 7 ngày liên tiếp',
    icon: '🔥',
    category: 'exercise',
    trigger_type: 'exercise_streak',
    trigger_condition: JSON.stringify({ days: 7 }),
    points: 50,
    rarity: 'rare',
  },
  {
    name: 'Marathon Master',
    name_vi: 'Bậc thầy marathon',
    description: 'Complete 30 exercise sessions',
    description_vi: 'Hoàn thành 30 buổi tập',
    icon: '🏅',
    category: 'exercise',
    trigger_type: 'total_exercises',
    trigger_condition: JSON.stringify({ count: 30 }),
    points: 100,
    rarity: 'epic',
  },
  {
    name: 'Hydration Hero',
    name_vi: 'Anh hùng nước',
    description: 'Reach water goal for 30 days',
    description_vi: 'Đạt mục tiêu uống nước 30 ngày',
    icon: '💧',
    category: 'water',
    trigger_type: 'water_days',
    trigger_condition: JSON.stringify({ days: 30 }),
    points: 100,
    rarity: 'epic',
  },
  {
    name: 'Water Warrior',
    name_vi: 'Chiến binh nước',
    description: 'Reach water goal for 7 days',
    description_vi: 'Đạt mục tiêu uống nước 7 ngày',
    icon: '💦',
    category: 'water',
    trigger_type: 'water_days',
    trigger_condition: JSON.stringify({ days: 7 }),
    points: 30,
    rarity: 'common',
  },
  {
    name: 'Sleep Champion',
    name_vi: 'Nhà vô địch giấc ngủ',
    description: 'Get 8+ hours of sleep for 7 nights',
    description_vi: 'Ngủ đủ 8 giờ trong 7 đêm',
    icon: '😴',
    category: 'sleep',
    trigger_type: 'sleep_quality',
    trigger_condition: JSON.stringify({ hours: 8, days: 7 }),
    points: 50,
    rarity: 'rare',
  },
  {
    name: 'Early Bird',
    name_vi: 'Chim sớm',
    description: 'Log your first sleep session',
    description_vi: 'Ghi nhận giấc ngủ đầu tiên',
    icon: '🌅',
    category: 'sleep',
    trigger_type: 'total_sleep_logs',
    trigger_condition: JSON.stringify({ count: 1 }),
    points: 10,
    rarity: 'common',
  },
  {
    name: 'Nutrition Novice',
    name_vi: 'Người mới dinh dưỡng',
    description: 'Log your first meal',
    description_vi: 'Ghi nhận bữa ăn đầu tiên',
    icon: '🍽️',
    category: 'nutrition',
    trigger_type: 'total_meals',
    trigger_condition: JSON.stringify({ count: 1 }),
    points: 10,
    rarity: 'common',
  },
  {
    name: 'Calorie Counter',
    name_vi: 'Người đếm calo',
    description: 'Log meals for 30 days',
    description_vi: 'Ghi nhận bữa ăn trong 30 ngày',
    icon: '📊',
    category: 'nutrition',
    trigger_type: 'meal_days',
    trigger_condition: JSON.stringify({ days: 30 }),
    points: 100,
    rarity: 'epic',
  },
  {
    name: 'Goal Getter',
    name_vi: 'Người đạt mục tiêu',
    description: 'Complete your first goal',
    description_vi: 'Hoàn thành mục tiêu đầu tiên',
    icon: '🎯',
    category: 'goals',
    trigger_type: 'goals_completed',
    trigger_condition: JSON.stringify({ count: 1 }),
    points: 50,
    rarity: 'rare',
  },
  {
    name: 'Consistency King',
    name_vi: 'Vua kiên trì',
    description: 'Log health data for 30 consecutive days',
    description_vi: 'Ghi nhận dữ liệu sức khỏe 30 ngày liên tiếp',
    icon: '👑',
    category: 'general',
    trigger_type: 'consecutive_days',
    trigger_condition: JSON.stringify({ days: 30 }),
    points: 150,
    rarity: 'legendary',
  },
  {
    name: 'Health Tracker',
    name_vi: 'Người theo dõi sức khỏe',
    description: 'Log health data for 7 consecutive days',
    description_vi: 'Ghi nhận dữ liệu sức khỏe 7 ngày liên tiếp',
    icon: '📈',
    category: 'general',
    trigger_type: 'consecutive_days',
    trigger_condition: JSON.stringify({ days: 7 }),
    points: 30,
    rarity: 'common',
  },
  {
    name: 'Weight Watcher',
    name_vi: 'Người theo dõi cân nặng',
    description: 'Log your BMI 10 times',
    description_vi: 'Ghi nhận BMI 10 lần',
    icon: '⚖️',
    category: 'bmi',
    trigger_type: 'total_bmi_logs',
    trigger_condition: JSON.stringify({ count: 10 }),
    points: 30,
    rarity: 'common',
  },
  {
    name: 'Medicine Master',
    name_vi: 'Bậc thầy uống thuốc',
    description: 'Take medication on time for 30 days',
    description_vi: 'Uống thuốc đúng giờ trong 30 ngày',
    icon: '💊',
    category: 'medication',
    trigger_type: 'medication_compliance',
    trigger_condition: JSON.stringify({ days: 30, percentage: 90 }),
    points: 100,
    rarity: 'epic',
  },
  {
    name: 'Social Butterfly',
    name_vi: 'Bướm xã hội',
    description: 'Add 5 friends',
    description_vi: 'Thêm 5 bạn bè',
    icon: '🦋',
    category: 'social',
    trigger_type: 'total_friends',
    trigger_condition: JSON.stringify({ count: 5 }),
    points: 30,
    rarity: 'common',
  },
];

export const seedAchievements = async () => {
  try {
    console.log('Starting achievement seeding...');
    
    for (const achievement of achievements) {
      const [existing] = await pool.query(
        'SELECT id FROM Achievements WHERE name = ?',
        [achievement.name]
      );
      
      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO Achievements (name, name_vi, description, description_vi, icon, category, trigger_type, trigger_condition, points, rarity)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            achievement.name,
            achievement.name_vi,
            achievement.description,
            achievement.description_vi,
            achievement.icon,
            achievement.category,
            achievement.trigger_type,
            achievement.trigger_condition,
            achievement.points,
            achievement.rarity,
          ]
        );
        console.log(`Seeded: ${achievement.name_vi}`);
      } else {
        console.log(`Skipped (exists): ${achievement.name_vi}`);
      }
    }
    
    console.log('Achievement seeding completed!');
  } catch (err) {
    console.error('Achievement seeding error:', err);
    throw err;
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  seedAchievements()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
