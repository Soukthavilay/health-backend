import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../../.env') });

const bodyParts = [
  { name: 'Head', name_vi: 'Đầu', icon: '🧠' },
  { name: 'Chest', name_vi: 'Ngực', icon: '🫁' },
  { name: 'Abdomen', name_vi: 'Bụng', icon: '🫃' },
  { name: 'Limbs', name_vi: 'Tứ chi', icon: '🦵' },
  { name: 'General', name_vi: 'Toàn thân', icon: '🧍' },
];

const symptoms = [
  { body_part: 'Head', name: 'Headache', name_vi: 'Đau đầu', severity: 2 },
  { body_part: 'Head', name: 'Dizziness', name_vi: 'Chóng mặt', severity: 2 },
  { body_part: 'Head', name: 'Migraine', name_vi: 'Đau nửa đầu', severity: 3 },
  { body_part: 'Head', name: 'Sore throat', name_vi: 'Đau họng', severity: 1 },
  { body_part: 'Head', name: 'Runny nose', name_vi: 'Sổ mũi', severity: 1 },
  { body_part: 'Head', name: 'Stuffy nose', name_vi: 'Nghẹt mũi', severity: 1 },
  
  { body_part: 'Chest', name: 'Cough', name_vi: 'Ho', severity: 2 },
  { body_part: 'Chest', name: 'Chest pain', name_vi: 'Đau ngực', severity: 3 },
  { body_part: 'Chest', name: 'Shortness of breath', name_vi: 'Khó thở', severity: 3 },
  { body_part: 'Chest', name: 'Palpitations', name_vi: 'Hồi hộp', severity: 2 },
  
  { body_part: 'Abdomen', name: 'Stomach ache', name_vi: 'Đau bụng', severity: 2 },
  { body_part: 'Abdomen', name: 'Nausea', name_vi: 'Buồn nôn', severity: 2 },
  { body_part: 'Abdomen', name: 'Vomiting', name_vi: 'Nôn', severity: 2 },
  { body_part: 'Abdomen', name: 'Diarrhea', name_vi: 'Tiêu chảy', severity: 2 },
  { body_part: 'Abdomen', name: 'Constipation', name_vi: 'Táo bón', severity: 1 },
  { body_part: 'Abdomen', name: 'Bloating', name_vi: 'Đầy hơi', severity: 1 },
  
  { body_part: 'Limbs', name: 'Joint pain', name_vi: 'Đau khớp', severity: 2 },
  { body_part: 'Limbs', name: 'Muscle pain', name_vi: 'Đau cơ', severity: 2 },
  { body_part: 'Limbs', name: 'Numbness', name_vi: 'Tê', severity: 2 },
  { body_part: 'Limbs', name: 'Swelling', name_vi: 'Sưng', severity: 2 },
  { body_part: 'Limbs', name: 'Weakness', name_vi: 'Yếu', severity: 2 },
  
  { body_part: 'General', name: 'Fever', name_vi: 'Sốt', severity: 3 },
  { body_part: 'General', name: 'Fatigue', name_vi: 'Mệt mỏi', severity: 2 },
  { body_part: 'General', name: 'Chills', name_vi: 'Ớn lạnh', severity: 2 },
  { body_part: 'General', name: 'Loss of appetite', name_vi: 'Mất cảm giác ngon miệng', severity: 1 },
  { body_part: 'General', name: 'Weight loss', name_vi: 'Sụt cân', severity: 2 },
  { body_part: 'General', name: 'Insomnia', name_vi: 'Mất ngủ', severity: 2 },
];

export const seedSymptoms = async () => {
  try {
    console.log('Starting symptom seeding...');
    
    const bodyPartMap = {};
    
    for (const bodyPart of bodyParts) {
      const [existing] = await pool.query(
        'SELECT id FROM BodyParts WHERE name = ?',
        [bodyPart.name]
      );
      
      if (existing.length === 0) {
        const [result] = await pool.query(
          'INSERT INTO BodyParts (name, name_vi, icon) VALUES (?, ?, ?)',
          [bodyPart.name, bodyPart.name_vi, bodyPart.icon]
        );
        bodyPartMap[bodyPart.name] = result.insertId;
        console.log(`Seeded body part: ${bodyPart.name_vi}`);
      } else {
        bodyPartMap[bodyPart.name] = existing[0].id;
        console.log(`Skipped body part (exists): ${bodyPart.name_vi}`);
      }
    }
    
    for (const symptom of symptoms) {
      const bodyPartId = bodyPartMap[symptom.body_part];
      
      const [existing] = await pool.query(
        'SELECT id FROM Symptoms WHERE name = ? AND body_part_id = ?',
        [symptom.name, bodyPartId]
      );
      
      if (existing.length === 0) {
        await pool.query(
          'INSERT INTO Symptoms (body_part_id, name, name_vi, severity_level) VALUES (?, ?, ?, ?)',
          [bodyPartId, symptom.name, symptom.name_vi, symptom.severity]
        );
        console.log(`Seeded symptom: ${symptom.name_vi}`);
      } else {
        console.log(`Skipped symptom (exists): ${symptom.name_vi}`);
      }
    }
    
    console.log('Symptom seeding completed!');
  } catch (err) {
    console.error('Symptom seeding error:', err);
    throw err;
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  seedSymptoms()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
