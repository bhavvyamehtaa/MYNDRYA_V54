USE myndraya_db;

INSERT INTO users (
  user_id, user_name, age, gender, device_id, phone_model, app_version
) VALUES (
  'U001', 'Rahul Sharma', 28, 'Male', 'android-device-id', 'Samsung M33', '1.0.0'
) ON DUPLICATE KEY UPDATE
  user_name = VALUES(user_name),
  age = VALUES(age),
  gender = VALUES(gender),
  device_id = VALUES(device_id),
  phone_model = VALUES(phone_model),
  app_version = VALUES(app_version);

INSERT INTO sessions (
  session_id, user_id, session_start_time, session_end_time,
  ring_connection_status, glasses_connection_status
) VALUES (
  'S001', 'U001', 1710000000000, NULL, 'Connected', 'Connected'
) ON DUPLICATE KEY UPDATE
  ring_connection_status = VALUES(ring_connection_status),
  glasses_connection_status = VALUES(glasses_connection_status);

INSERT INTO sensor_readings (
  user_id, session_id, timestamp, heart_rate, spo2, steps, movement_level,
  accelerometer_x, accelerometer_y, accelerometer_z, fidgeting_detected,
  ring_connected, glasses_connected, ring_battery, glasses_battery
) VALUES
('U001', 'S001', 1710000000000, 102, 98, 2450, 'High', 0.12, 0.45, 0.89, true, true, true, 82, 74),
('U001', 'S001', 1710000120000, 92, 98, 2520, 'Medium', 0.08, 0.22, 0.40, false, true, true, 81, 73);

INSERT INTO wellness_events (
  event_id, user_id, session_id, timestamp, event_type, priority, trigger_reason,
  heart_rate_at_trigger, spo2_at_trigger, movement_level_at_trigger,
  snapshot_captured, audio_captured, snapshot_cloud_url, audio_cloud_url,
  therapist_reviewed, therapist_note
) VALUES (
  'E001', 'U001', 'S001', 1710000000000, 'Possible Anxiety Pattern', 'Red',
  'HR > 100 with fidgeting and high movement', 108, 98, 'High',
  true, true, NULL, NULL, false, ''
) ON DUPLICATE KEY UPDATE
  therapist_reviewed = VALUES(therapist_reviewed);

INSERT INTO dashboard_summaries (
  user_id, session_id, current_status, total_anxiety_triggers_today,
  total_stress_triggers_today, total_snapshots_captured, average_heart_rate,
  lowest_spo2, highest_movement_spike, total_active_minutes, last_updated
) VALUES (
  'U001', 'S001', 'Possible Anxiety Pattern', 3, 1, 3, 92, 96, 8.7, 42, 1710000000000
);

INSERT INTO therapist_notes (
  note_id, user_id, therapist_name, note, timestamp
) VALUES (
  'N001', 'U001', 'Dr. Mehta',
  'Patient showed elevated HR and fidgeting between 12:30 PM and 12:45 PM. Recommend follow-up.',
  1710000000000
) ON DUPLICATE KEY UPDATE
  note = VALUES(note);
