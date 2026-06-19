CREATE DATABASE IF NOT EXISTS myndraya_db;
USE myndraya_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(100) UNIQUE NOT NULL,
  user_name VARCHAR(150) NOT NULL,
  age INT NULL,
  gender VARCHAR(50) NULL,
  device_id VARCHAR(150) NULL,
  phone_model VARCHAR(150) NULL,
  app_version VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) UNIQUE NOT NULL,
  user_id VARCHAR(100) NOT NULL,
  session_start_time BIGINT NULL,
  session_end_time BIGINT NULL,
  ring_connection_status VARCHAR(50) NULL,
  glasses_connection_status VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sessions_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sensor_readings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  session_id VARCHAR(100) NOT NULL,
  timestamp BIGINT NOT NULL,
  heart_rate INT NULL,
  spo2 INT NULL,
  steps INT NULL,
  movement_level VARCHAR(50) NULL,
  accelerometer_x FLOAT NULL,
  accelerometer_y FLOAT NULL,
  accelerometer_z FLOAT NULL,
  fidgeting_detected BOOLEAN DEFAULT FALSE,
  ring_connected BOOLEAN DEFAULT FALSE,
  glasses_connected BOOLEAN DEFAULT FALSE,
  ring_battery INT NULL,
  glasses_battery INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sensor_user_id (user_id),
  INDEX idx_sensor_session_id (session_id),
  INDEX idx_sensor_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wellness_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id VARCHAR(100) UNIQUE NOT NULL,
  user_id VARCHAR(100) NOT NULL,
  session_id VARCHAR(100) NOT NULL,
  timestamp BIGINT NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  priority VARCHAR(50) NOT NULL,
  trigger_reason TEXT NULL,
  heart_rate_at_trigger INT NULL,
  spo2_at_trigger INT NULL,
  movement_level_at_trigger VARCHAR(50) NULL,
  snapshot_captured BOOLEAN DEFAULT FALSE,
  audio_captured BOOLEAN DEFAULT FALSE,
  snapshot_cloud_url TEXT NULL,
  audio_cloud_url TEXT NULL,
  therapist_reviewed BOOLEAN DEFAULT FALSE,
  therapist_note TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_wellness_user_id (user_id),
  INDEX idx_wellness_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dashboard_summaries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  session_id VARCHAR(100) NOT NULL,
  current_status VARCHAR(100) NULL,
  total_anxiety_triggers_today INT DEFAULT 0,
  total_stress_triggers_today INT DEFAULT 0,
  total_snapshots_captured INT DEFAULT 0,
  average_heart_rate FLOAT NULL,
  lowest_spo2 INT NULL,
  highest_movement_spike FLOAT NULL,
  total_active_minutes INT DEFAULT 0,
  last_updated BIGINT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dashboard_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS therapist_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  note_id VARCHAR(100) UNIQUE NOT NULL,
  user_id VARCHAR(100) NOT NULL,
  therapist_name VARCHAR(150) NULL,
  note TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notes_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
