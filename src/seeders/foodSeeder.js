import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../../.env') });

const vietnameseFoods = [
  { name: 'Cơm trắng', calories_per_100g: 130, protein_g: 2.7, carbs_g: 28, fat_g: 0.3 },
  { name: 'Phở bò', calories_per_100g: 92, protein_g: 5.2, carbs_g: 15, fat_g: 1.5 },
  { name: 'Bánh mì', calories_per_100g: 265, protein_g: 9, carbs_g: 49, fat_g: 3.2 },
  { name: 'Bún chả', calories_per_100g: 150, protein_g: 8, carbs_g: 20, fat_g: 4 },
  { name: 'Thịt heo', calories_per_100g: 242, protein_g: 27, carbs_g: 0, fat_g: 14 },
  { name: 'Thịt gà', calories_per_100g: 165, protein_g: 31, carbs_g: 0, fat_g: 3.6 },
  { name: 'Thịt bò', calories_per_100g: 250, protein_g: 26, carbs_g: 0, fat_g: 15 },
  { name: 'Cá', calories_per_100g: 206, protein_g: 22, carbs_g: 0, fat_g: 12 },
  { name: 'Tôm', calories_per_100g: 99, protein_g: 24, carbs_g: 0.2, fat_g: 0.3 },
  { name: 'Trứng gà', calories_per_100g: 155, protein_g: 13, carbs_g: 1.1, fat_g: 11 },
  { name: 'Rau xanh', calories_per_100g: 23, protein_g: 2.9, carbs_g: 3.6, fat_g: 0.4 },
  { name: 'Cà chua', calories_per_100g: 18, protein_g: 0.9, carbs_g: 3.9, fat_g: 0.2 },
  { name: 'Dưa chuột', calories_per_100g: 16, protein_g: 0.7, carbs_g: 3.6, fat_g: 0.1 },
  { name: 'Cà rốt', calories_per_100g: 41, protein_g: 0.9, carbs_g: 10, fat_g: 0.2 },
  { name: 'Khoai tây', calories_per_100g: 77, protein_g: 2, carbs_g: 17, fat_g: 0.1 },
  { name: 'Khoai lang', calories_per_100g: 86, protein_g: 1.6, carbs_g: 20, fat_g: 0.1 },
  { name: 'Đậu phụ', calories_per_100g: 76, protein_g: 8, carbs_g: 1.9, fat_g: 4.8 },
  { name: 'Sữa tươi', calories_per_100g: 61, protein_g: 3.2, carbs_g: 4.8, fat_g: 3.3 },
  { name: 'Sữa chua', calories_per_100g: 59, protein_g: 3.5, carbs_g: 4.7, fat_g: 3.3 },
  { name: 'Chuối', calories_per_100g: 89, protein_g: 1.1, carbs_g: 23, fat_g: 0.3 },
  { name: 'Táo', calories_per_100g: 52, protein_g: 0.3, carbs_g: 14, fat_g: 0.2 },
  { name: 'Cam', calories_per_100g: 47, protein_g: 0.9, carbs_g: 12, fat_g: 0.1 },
  { name: 'Xoài', calories_per_100g: 60, protein_g: 0.8, carbs_g: 15, fat_g: 0.4 },
  { name: 'Dưa hấu', calories_per_100g: 30, protein_g: 0.6, carbs_g: 8, fat_g: 0.2 },
  { name: 'Bơ', calories_per_100g: 160, protein_g: 2, carbs_g: 9, fat_g: 15 },
  { name: 'Gạo lứt', calories_per_100g: 111, protein_g: 2.6, carbs_g: 23, fat_g: 0.9 },
  { name: 'Bún', calories_per_100g: 109, protein_g: 1.8, carbs_g: 25, fat_g: 0.2 },
  { name: 'Miến', calories_per_100g: 351, protein_g: 0.2, carbs_g: 86, fat_g: 0.1 },
  { name: 'Bánh phở', calories_per_100g: 109, protein_g: 1.8, carbs_g: 25, fat_g: 0.2 },
  { name: 'Mì', calories_per_100g: 138, protein_g: 4.5, carbs_g: 25, fat_g: 2.1 },
  { name: 'Đậu xanh', calories_per_100g: 347, protein_g: 24, carbs_g: 63, fat_g: 1.2 },
  { name: 'Đậu đỏ', calories_per_100g: 333, protein_g: 20, carbs_g: 63, fat_g: 0.5 },
  { name: 'Đậu đen', calories_per_100g: 341, protein_g: 21, carbs_g: 63, fat_g: 1.4 },
  { name: 'Hạt điều', calories_per_100g: 553, protein_g: 18, carbs_g: 30, fat_g: 44 },
  { name: 'Hạt óc chó', calories_per_100g: 654, protein_g: 15, carbs_g: 14, fat_g: 65 },
  { name: 'Hạt hạnh nhân', calories_per_100g: 579, protein_g: 21, carbs_g: 22, fat_g: 50 },
  { name: 'Nước dừa', calories_per_100g: 19, protein_g: 0.7, carbs_g: 3.7, fat_g: 0.2 },
  { name: 'Nước mía', calories_per_100g: 40, protein_g: 0.2, carbs_g: 10, fat_g: 0 },
  { name: 'Chè', calories_per_100g: 120, protein_g: 2, carbs_g: 25, fat_g: 1.5 },
  { name: 'Bánh bao', calories_per_100g: 220, protein_g: 7, carbs_g: 35, fat_g: 6 },
  { name: 'Xôi', calories_per_100g: 116, protein_g: 2.4, carbs_g: 25, fat_g: 0.4 },
  { name: 'Bánh cuốn', calories_per_100g: 95, protein_g: 3, carbs_g: 18, fat_g: 1.2 },
  { name: 'Nem rán', calories_per_100g: 250, protein_g: 10, carbs_g: 20, fat_g: 15 },
  { name: 'Gỏi cuốn', calories_per_100g: 85, protein_g: 5, carbs_g: 12, fat_g: 2 },
  { name: 'Canh chua', calories_per_100g: 45, protein_g: 4, carbs_g: 6, fat_g: 1 },
  { name: 'Lẩu', calories_per_100g: 80, protein_g: 8, carbs_g: 5, fat_g: 3 },
  { name: 'Cháo', calories_per_100g: 45, protein_g: 1.5, carbs_g: 9, fat_g: 0.3 },
  { name: 'Bánh xèo', calories_per_100g: 180, protein_g: 6, carbs_g: 22, fat_g: 8 },
  { name: 'Bún bò Huế', calories_per_100g: 110, protein_g: 6, carbs_g: 16, fat_g: 3 },
  { name: 'Hủ tiếu', calories_per_100g: 105, protein_g: 4, carbs_g: 20, fat_g: 1.5 },
];

export const seedFoods = async () => {
  try {
    console.log('Starting food seeding...');
    
    for (const food of vietnameseFoods) {
      const [existing] = await pool.query(
        'SELECT id FROM Foods WHERE name = ? AND is_custom = FALSE',
        [food.name]
      );
      
      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO Foods (name, calories_per_100g, protein_g, carbs_g, fat_g, is_custom)
           VALUES (?, ?, ?, ?, ?, FALSE)`,
          [food.name, food.calories_per_100g, food.protein_g, food.carbs_g, food.fat_g]
        );
        console.log(`Seeded: ${food.name}`);
      } else {
        console.log(`Skipped (exists): ${food.name}`);
      }
    }
    
    console.log('Food seeding completed!');
  } catch (err) {
    console.error('Food seeding error:', err);
    throw err;
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  seedFoods()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
