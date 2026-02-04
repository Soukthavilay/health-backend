import pool from '../config/db.js';

export const createChallenge = async ({ name, description, type, goalValue, startDate, endDate, createdBy, isPublic }) => {
  const [result] = await pool.query(
    'INSERT INTO Challenges (name, description, type, goal_value, start_date, end_date, created_by, is_public) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [name, description || null, type, goalValue, startDate, endDate, createdBy, isPublic !== false]
  );
  
  await pool.query(
    'INSERT INTO ChallengeParticipants (challenge_id, user_id, score) VALUES (?, ?, 0)',
    [result.insertId, createdBy]
  );
  
  return {
    id: result.insertId,
    name,
    description,
    type,
    goal_value: goalValue,
    start_date: startDate,
    end_date: endDate,
    created_by: createdBy,
    is_public: isPublic !== false,
  };
};

export const getChallenges = async ({ isPublic, status }) => {
  let query = 'SELECT c.*, COUNT(cp.id) as participants_count FROM Challenges c LEFT JOIN ChallengeParticipants cp ON c.id = cp.challenge_id';
  const params = [];
  const conditions = [];
  
  if (isPublic !== undefined) {
    conditions.push('c.is_public = ?');
    params.push(isPublic);
  }
  
  if (status === 'active') {
    conditions.push('c.start_date <= CURDATE() AND c.end_date >= CURDATE()');
  } else if (status === 'upcoming') {
    conditions.push('c.start_date > CURDATE()');
  } else if (status === 'completed') {
    conditions.push('c.end_date < CURDATE()');
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' GROUP BY c.id ORDER BY c.created_at DESC';
  
  const [rows] = await pool.query(query, params);
  return rows;
};

export const getChallengeById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM Challenges WHERE id = ?', [id]);
  return rows[0] || null;
};

export const joinChallenge = async ({ challengeId, userId }) => {
  const [result] = await pool.query(
    'INSERT INTO ChallengeParticipants (challenge_id, user_id, score) VALUES (?, ?, 0)',
    [challengeId, userId]
  );
  return { id: result.insertId, challenge_id: challengeId, user_id: userId, score: 0 };
};

export const getParticipants = async ({ challengeId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM ChallengeParticipants WHERE challenge_id = ?',
    [challengeId]
  );
  return rows;
};

export const updateParticipantScore = async ({ challengeId, userId, score }) => {
  await pool.query(
    'UPDATE ChallengeParticipants SET score = ? WHERE challenge_id = ? AND user_id = ?',
    [score, challengeId, userId]
  );
};

export const getLeaderboard = async ({ challengeId }) => {
  const [rows] = await pool.query(
    `SELECT cp.*, u.username, u.email
     FROM ChallengeParticipants cp
     JOIN Users u ON cp.user_id = u.id
     WHERE cp.challenge_id = ?
     ORDER BY cp.score DESC`,
    [challengeId]
  );
  return rows;
};

export const checkParticipation = async ({ challengeId, userId }) => {
  const [rows] = await pool.query(
    'SELECT * FROM ChallengeParticipants WHERE challenge_id = ? AND user_id = ?',
    [challengeId, userId]
  );
  return rows.length > 0;
};
