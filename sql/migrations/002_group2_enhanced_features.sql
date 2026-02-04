-- Group 2 Enhanced Features Migration
-- Nutrition/Meals, Goals, Vitals

-- Foods Database
CREATE TABLE IF NOT EXISTS Foods (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  calories_per_100g INT NOT NULL,
  protein_g DECIMAL(5,2),
  carbs_g DECIMAL(5,2),
  fat_g DECIMAL(5,2),
  fiber_g DECIMAL(5,2),
  is_custom BOOLEAN DEFAULT FALSE,
  created_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES Users(id) ON DELETE SET NULL,
  INDEX idx_name (name),
  INDEX idx_custom (is_custom, created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Meal Logs
CREATE TABLE IF NOT EXISTS MealLogs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  food_id INT,
  custom_name VARCHAR(200),
  meal_type ENUM('breakfast', 'lunch', 'dinner', 'snack') NOT NULL,
  grams INT NOT NULL,
  calculated_calories INT NOT NULL,
  calculated_protein DECIMAL(5,2),
  calculated_carbs DECIMAL(5,2),
  calculated_fat DECIMAL(5,2),
  date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (food_id) REFERENCES Foods(id) ON DELETE SET NULL,
  INDEX idx_user_date (user_id, date),
  INDEX idx_user_meal_date (user_id, meal_type, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add calorie goal to UserProfiles
ALTER TABLE UserProfiles 
  ADD COLUMN daily_calorie_goal INT DEFAULT 2000 AFTER daily_water_goal_ml;

-- Health Goals
CREATE TABLE IF NOT EXISTS HealthGoals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('weight_loss', 'weight_gain', 'exercise_days', 'water_intake', 'sleep_hours', 'steps') NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  current_value DECIMAL(10,2) DEFAULT 0,
  unit VARCHAR(50) NOT NULL,
  deadline DATE,
  description TEXT,
  status ENUM('active', 'completed', 'abandoned') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_status (user_id, status),
  INDEX idx_user_type (user_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Goal Progress History
CREATE TABLE IF NOT EXISTS GoalProgress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  goal_id INT NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  notes TEXT,
  recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (goal_id) REFERENCES HealthGoals(id) ON DELETE CASCADE,
  INDEX idx_goal_date (goal_id, recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Vital Signs
CREATE TABLE IF NOT EXISTS VitalSigns (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('heart_rate', 'blood_pressure', 'spo2', 'temperature', 'blood_sugar') NOT NULL,
  value DECIMAL(6,2) NOT NULL,
  value2 DECIMAL(6,2),
  unit VARCHAR(20),
  notes TEXT,
  measured_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_user_type_date (user_id, type, measured_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
