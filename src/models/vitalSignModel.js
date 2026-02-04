import pool from '../config/db.js';

export const createVitalSign = async ({ userId, type, value, value2, unit, notes, measuredAt }) => {
  const [result] = await pool.query(
    'INSERT INTO VitalSigns (user_id, type, value, value2, unit, notes, measured_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, type, value, value2 || null, unit || null, notes || null, measuredAt]
  );
  return {
    id: result.insertId,
    user_id: userId,
    type,
    value,
    value2,
    unit,
    notes,
    measured_at: measuredAt,
  };
};

export const getVitalSigns = async ({ userId, type, fromDate, toDate }) => {
  let query = 'SELECT * FROM VitalSigns WHERE user_id = ?';
  const params = [userId];
  
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }
  
  if (fromDate && toDate) {
    query += ' AND measured_at >= ? AND measured_at <= ?';
    params.push(fromDate, toDate);
  }
  
  query += ' ORDER BY measured_at DESC';
  
  const [rows] = await pool.query(query, params);
  return rows;
};

export const getLatestVitals = async ({ userId }) => {
  const types = ['heart_rate', 'blood_pressure', 'spo2', 'temperature', 'blood_sugar'];
  const latestVitals = {};
  
  for (const type of types) {
    const [rows] = await pool.query(
      'SELECT * FROM VitalSigns WHERE user_id = ? AND type = ? ORDER BY measured_at DESC LIMIT 1',
      [userId, type]
    );
    latestVitals[type] = rows[0] || null;
  }
  
  return latestVitals;
};
