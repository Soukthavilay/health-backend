-- Group 1 Core Features Migration
-- Water Intake, Exercise, Sleep, Medication Compliance

-- Water Intake Table
CREATE TABLE IF NOT EXISTS WaterIntake (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  amount_ml INT NOT NULL,
  logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, logged_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add water goal to UserProfiles
ALTER TABLE UserProfiles 
  ADD COLUMN daily_water_goal_ml INT DEFAULT 2000 AFTER weight_kg;

-- Exercise Logs Table
CREATE TABLE IF NOT EXISTS ExerciseLogs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('running', 'walking', 'gym', 'yoga', 'swimming', 'cycling', 'other') NOT NULL,
  duration_min INT NOT NULL,
  calories INT,
  notes TEXT,
  exercised_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, exercised_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Exercise Streaks Table
CREATE TABLE IF NOT EXISTS ExerciseStreaks (
  user_id INT PRIMARY KEY,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_exercise_date DATE,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sleep Logs Table
CREATE TABLE IF NOT EXISTS SleepLogs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  sleep_time DATETIME NOT NULL,
  wake_time DATETIME NOT NULL,
  duration_hours DECIMAL(4,2) NOT NULL,
  quality ENUM('poor', 'fair', 'good', 'excellent'),
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, sleep_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Medication Compliance Table
CREATE TABLE IF NOT EXISTS MedicationCompliance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  reminder_id INT NOT NULL,
  user_id INT NOT NULL,
  done_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reminder_id) REFERENCES RemindersV2(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_reminder_date (reminder_id, done_at),
  INDEX idx_user_date (user_id, done_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
