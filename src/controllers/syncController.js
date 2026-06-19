const db = require("../db");
const { v2: cloudinary } = require("cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

function toMillis(value) {
  if (!value) return Date.now();
  const millis = Date.parse(value);
  return Number.isFinite(millis) ? millis : Date.now();
}

function numberValue(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function metric(metrics, key) {
  if (!metrics || typeof metrics !== "object") return null;
  return metrics[key] === undefined ? null : metrics[key];
}

function sessionIdFor(userId, timestamp) {
  const date = new Date(timestamp).toISOString().slice(0, 10);
  return `${userId}-${date}`;
}

function cloudinaryReady() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function storeMediaUploads(uploads) {
  const urls = {};
  if (!cloudinaryReady()) return urls;

  for (const media of uploads || []) {
    if (!media.externalMediaId || !media.base64Data) continue;
    const contentType = media.contentType || "application/octet-stream";
    const result = await cloudinary.uploader.upload(
      `data:${contentType};base64,${media.base64Data}`,
      {
        folder: "myndraya",
        public_id: media.externalMediaId,
        resource_type: "auto",
        overwrite: true
      }
    );
    urls[media.mediaType || "capture"] = result.secure_url;
  }

  return urls;
}

async function syncBatch(req, res, next) {
  try {
    const payload = req.body || {};
    const user = payload.user || {};
    const userId = user.externalUserId || "01a";
    const metadata = user.metadata || {};
    const now = Date.now();
    const mediaUrls = await storeMediaUploads(payload.mediaUploads);

    await db.query(
      `
      INSERT INTO users (
        user_id, user_name, age, gender, device_id, phone_model, app_version
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        user_name = VALUES(user_name),
        age = VALUES(age),
        gender = VALUES(gender),
        device_id = VALUES(device_id),
        phone_model = VALUES(phone_model),
        app_version = VALUES(app_version)
      `,
      [
        userId,
        user.fullName || "Myndraya User",
        numberValue(metadata.age),
        metadata.gender || null,
        null,
        null,
        metadata.source || "MyndrayaRingGlasses Android"
      ]
    );

    const [dbUser] = await db.query("SELECT id FROM users WHERE user_id = ?", [userId]);
    const sessionIds = new Set();

    for (const reading of payload.sensorReadings || []) {
      const timestamp = toMillis(reading.recordedAt);
      const sessionId = sessionIdFor(userId, timestamp);
      sessionIds.add(sessionId);

      const row = {
        heartRate: null,
        spo2: null,
        steps: null,
        movementLevel: null,
        accelerometerX: null,
        accelerometerY: null,
        accelerometerZ: null
      };

      if (reading.sensorType === "heart_rate") row.heartRate = numberValue(reading.value);
      if (reading.sensorType === "spo2") row.spo2 = numberValue(reading.value);
      if (reading.sensorType === "steps") row.steps = numberValue(reading.value);
      if (reading.sensorType === "movement") {
        const metadata = reading.metadata || {};
        row.movementLevel = String(reading.value || "");
        row.accelerometerX = numberValue(metadata.accelerometerX);
        row.accelerometerY = numberValue(metadata.accelerometerY);
        row.accelerometerZ = numberValue(metadata.accelerometerZ);
      }

      await db.query(
        `
        INSERT INTO sensor_readings (
          user_id, session_id, timestamp, heart_rate, spo2, steps, movement_level,
          accelerometer_x, accelerometer_y, accelerometer_z,
          fidgeting_detected, ring_connected, glasses_connected
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          sessionId,
          timestamp,
          row.heartRate,
          row.spo2,
          row.steps,
          row.movementLevel,
          row.accelerometerX,
          row.accelerometerY,
          row.accelerometerZ,
          false,
          reading.quality === "connected",
          null
        ]
      );
    }

    for (const dashboard of payload.therapistDashboard || []) {
      const timestamp = toMillis(dashboard.recordedAt);
      const sessionId = sessionIdFor(userId, timestamp);
      sessionIds.add(sessionId);
      const metrics = dashboard.metrics || {};

      await db.query(
        `
        INSERT INTO dashboard_summaries (
          user_id, session_id, current_status, total_anxiety_triggers_today,
          total_stress_triggers_today, total_snapshots_captured, average_heart_rate,
          lowest_spo2, highest_movement_spike, total_active_minutes, last_updated
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          sessionId,
          dashboard.riskLevel || dashboard.moodLabel || null,
          dashboard.riskLevel === "amber" ? 1 : 0,
          dashboard.stressLevel && dashboard.stressLevel >= 6 ? 1 : 0,
          mediaUrls.snapshot ? 1 : 0,
          numberValue(metric(metrics, "heartRate")),
          numberValue(metric(metrics, "spo2")),
          null,
          0,
          timestamp
        ]
      );

      if (dashboard.notes) {
        await db.query(
          `
          INSERT INTO therapist_notes (
            note_id, user_id, therapist_name, note, timestamp
          ) VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            note = VALUES(note),
            timestamp = VALUES(timestamp)
          `,
          [
            dashboard.externalRecordId || `dashboard-note-${timestamp}`,
            userId,
            "App",
            dashboard.notes,
            timestamp
          ]
        );
      }
    }

    for (const event of payload.wellnessEvents || []) {
      const timestamp = toMillis(event.startedAt);
      const sessionId = sessionIdFor(userId, timestamp);
      sessionIds.add(sessionId);
      const metadata = event.metadata || {};

      await db.query(
        `
        INSERT INTO wellness_events (
          event_id, user_id, session_id, timestamp, event_type, priority,
          trigger_reason, heart_rate_at_trigger, spo2_at_trigger,
          movement_level_at_trigger, snapshot_captured, audio_captured,
          snapshot_cloud_url, audio_cloud_url, therapist_reviewed, therapist_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          therapist_note = VALUES(therapist_note),
          snapshot_captured = VALUES(snapshot_captured),
          audio_captured = VALUES(audio_captured),
          snapshot_cloud_url = VALUES(snapshot_cloud_url),
          audio_cloud_url = VALUES(audio_cloud_url)
        `,
        [
          event.externalEventId,
          userId,
          sessionId,
          timestamp,
          event.eventType,
          event.severity || "low",
          event.summary || null,
          numberValue(metadata.heartRate),
          numberValue(metadata.spo2),
          metadata.movement || null,
          Boolean(mediaUrls.snapshot),
          Boolean(mediaUrls.audio),
          mediaUrls.snapshot || null,
          mediaUrls.audio || null,
          false,
          event.summary || null
        ]
      );
    }

    for (const sessionId of sessionIds) {
      await db.query(
        `
        INSERT INTO sessions (
          session_id, user_id, session_start_time, session_end_time,
          ring_connection_status, glasses_connection_status
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          session_end_time = VALUES(session_end_time)
        `,
        [sessionId, userId, now, now, null, null]
      );
    }

    res.status(201).json({
      status: "ok",
      requestId: `${Date.now()}`,
      userId: dbUser?.id || 0,
      dashboardCount: (payload.therapistDashboard || []).length,
      sensorCount: (payload.sensorReadings || []).length,
      wellnessCount: (payload.wellnessEvents || []).length,
      deviceCount: (payload.devices || []).length,
      mediaCount: (payload.mediaUploads || []).length
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { syncBatch };
