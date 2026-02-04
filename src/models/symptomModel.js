import pool from '../config/db.js';

export const getBodyParts = async () => {
  const [rows] = await pool.query('SELECT * FROM BodyParts ORDER BY id');
  return rows;
};

export const getSymptomsByBodyPart = async (bodyPartId) => {
  const [rows] = await pool.query(
    'SELECT * FROM Symptoms WHERE body_part_id = ? ORDER BY name_vi',
    [bodyPartId]
  );
  return rows;
};

export const getAllSymptoms = async () => {
  const [rows] = await pool.query('SELECT * FROM Symptoms ORDER BY name_vi');
  return rows;
};

export const createSymptomLog = async ({ userId, symptoms, durationDays, severity, analysisResult }) => {
  const [result] = await pool.query(
    'INSERT INTO SymptomLogs (user_id, symptoms, duration_days, severity, analysis_result) VALUES (?, ?, ?, ?, ?)',
    [userId, JSON.stringify(symptoms), durationDays || null, severity, JSON.stringify(analysisResult)]
  );
  return {
    id: result.insertId,
    user_id: userId,
    symptoms,
    duration_days: durationDays,
    severity,
    analysis_result: analysisResult,
  };
};

export const getSymptomLogs = async ({ userId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM SymptomLogs WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  
  return rows.map((row) => ({
    ...row,
    symptoms: JSON.parse(row.symptoms),
    analysis_result: JSON.parse(row.analysis_result),
  }));
};
