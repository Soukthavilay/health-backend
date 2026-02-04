-- Group 3 Advanced Features Migration
-- AI Chat, Symptom Checker, Period Tracker, Social/Community, Achievements

-- Period Tracker
CREATE TABLE IF NOT EXISTS PeriodLogs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  cycle_length INT,
  symptoms JSON,
  flow_level ENUM('light', 'medium', 'heavy'),
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS PeriodPredictions (
  user_id INT PRIMARY KEY,
  next_period_start DATE,
  next_period_end DATE,
  fertile_window_start DATE,
  fertile_window_end DATE,
  avg_cycle_length INT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Symptom Checker
CREATE TABLE IF NOT EXISTS BodyParts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  name_vi VARCHAR(100) NOT NULL,
  icon VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Symptoms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  body_part_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  name_vi VARCHAR(200) NOT NULL,
  severity_level INT DEFAULT 1,
  FOREIGN KEY (body_part_id) REFERENCES BodyParts(id),
  INDEX idx_body_part (body_part_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS SymptomLogs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  symptoms JSON NOT NULL,
  duration_days INT,
  severity ENUM('mild', 'moderate', 'severe') NOT NULL,
  analysis_result JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Social/Community
CREATE TABLE IF NOT EXISTS Friendships (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  friend_id INT NOT NULL,
  status ENUM('pending', 'accepted', 'rejected', 'blocked') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (friend_id) REFERENCES Users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_friendship (user_id, friend_id),
  INDEX idx_user_status (user_id, status),
  INDEX idx_friend_status (friend_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Challenges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  type ENUM('steps', 'exercise_minutes', 'water_intake', 'weight_loss', 'sleep_hours') NOT NULL,
  goal_value INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_by INT NOT NULL,
  is_public BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_dates (start_date, end_date),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ChallengeParticipants (
  id INT PRIMARY KEY AUTO_INCREMENT,
  challenge_id INT NOT NULL,
  user_id INT NOT NULL,
  score DECIMAL(10,2) DEFAULT 0,
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (challenge_id) REFERENCES Challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_participant (challenge_id, user_id),
  INDEX idx_challenge_score (challenge_id, score DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Achievements
CREATE TABLE IF NOT EXISTS Achievements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  name_vi VARCHAR(100) NOT NULL,
  description TEXT,
  description_vi TEXT,
  icon VARCHAR(100),
  category VARCHAR(50),
  trigger_type VARCHAR(50) NOT NULL,
  trigger_condition JSON NOT NULL,
  points INT DEFAULT 10,
  rarity ENUM('common', 'rare', 'epic', 'legendary') DEFAULT 'common'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS UserAchievements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  achievement_id INT NOT NULL,
  progress DECIMAL(5,2) DEFAULT 0,
  unlocked BOOLEAN DEFAULT FALSE,
  unlocked_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (achievement_id) REFERENCES Achievements(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_achievement (user_id, achievement_id),
  INDEX idx_user_unlocked (user_id, unlocked)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS UserLevels (
  user_id INT PRIMARY KEY,
  level INT DEFAULT 1,
  total_points INT DEFAULT 0,
  current_level_points INT DEFAULT 0,
  next_level_points INT DEFAULT 100,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- AI Chat (optional - for conversation history)
CREATE TABLE IF NOT EXISTS ChatConversations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_message_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, last_message_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ChatMessages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  conversation_id INT NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES ChatConversations(id) ON DELETE CASCADE,
  INDEX idx_conversation (conversation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
