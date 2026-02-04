import pool from '../config/db.js';

export const createPeriodLog = async ({ userId, startDate, endDate, symptoms, flowLevel, notes }) => {
  const [result] = await pool.query(
    'INSERT INTO PeriodLogs (user_id, start_date, end_date, symptoms, flow_level, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, startDate, endDate || null, symptoms ? JSON.stringify(symptoms) : null, flowLevel || null, notes || null]
  );
  
  let cycleLength = null;
  const [prevLogs] = await pool.query(
    'SELECT start_date FROM PeriodLogs WHERE user_id = ? AND start_date < ? ORDER BY start_date DESC LIMIT 1',
    [userId, startDate]
  );
  
  if (prevLogs.length > 0) {
    const prevStart = new Date(prevLogs[0].start_date);
    const currStart = new Date(startDate);
    cycleLength = Math.floor((currStart - prevStart) / (1000 * 60 * 60 * 24));
    
    await pool.query(
      'UPDATE PeriodLogs SET cycle_length = ? WHERE id = ?',
      [cycleLength, result.insertId]
    );
  }
  
  return {
    id: result.insertId,
    user_id: userId,
    start_date: startDate,
    end_date: endDate,
    cycle_length: cycleLength,
    symptoms,
    flow_level: flowLevel,
    notes,
  };
};

export const getPeriodLogs = async ({ userId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM PeriodLogs WHERE user_id = ? ORDER BY start_date DESC',
    [userId]
  );
  
  return rows.map((row) => ({
    ...row,
    symptoms: row.symptoms ? JSON.parse(row.symptoms) : null,
  }));
};

export const getPrediction = async ({ userId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM PeriodPredictions WHERE user_id = ?',
    [userId]
  );
  return rows[0] || null;
};

export const savePrediction = async ({ userId, prediction }) => {
  await pool.query(
    `INSERT INTO PeriodPredictions (user_id, next_period_start, next_period_end, fertile_window_start, fertile_window_end, avg_cycle_length)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       next_period_start = VALUES(next_period_start),
       next_period_end = VALUES(next_period_end),
       fertile_window_start = VALUES(fertile_window_start),
       fertile_window_end = VALUES(fertile_window_end),
       avg_cycle_length = VALUES(avg_cycle_length)`,
    [
      userId,
      prediction.next_period_start,
      prediction.next_period_end,
      prediction.fertile_window_start,
      prediction.fertile_window_end,
      prediction.avg_cycle_length,
    ]
  );
};
