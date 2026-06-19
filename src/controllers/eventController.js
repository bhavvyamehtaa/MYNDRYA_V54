const { body } = require("express-validator");
const db = require("../db");
const { bool, nullable, validate } = require("../utils/validation");

const eventValidators = [
  body("eventId").isString().notEmpty(),
  body("userId").isString().notEmpty(),
  body("sessionId").isString().notEmpty(),
  body("timestamp").isInt(),
  body("eventType").isString().notEmpty(),
  body("priority").isString().notEmpty(),
  validate
];

async function uploadWellnessEvent(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
      `
      INSERT INTO wellness_events (
        event_id, user_id, session_id, timestamp, event_type, priority,
        trigger_reason, heart_rate_at_trigger, spo2_at_trigger,
        movement_level_at_trigger, snapshot_captured, audio_captured,
        snapshot_cloud_url, audio_cloud_url, therapist_reviewed, therapist_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        therapist_reviewed = VALUES(therapist_reviewed),
        therapist_note = VALUES(therapist_note),
        snapshot_cloud_url = VALUES(snapshot_cloud_url),
        audio_cloud_url = VALUES(audio_cloud_url)
      `,
      [
        body.eventId,
        body.userId,
        body.sessionId,
        body.timestamp,
        body.eventType,
        body.priority,
        nullable(body.triggerReason),
        nullable(body.heartRateAtTrigger),
        nullable(body.spo2AtTrigger),
        nullable(body.movementLevelAtTrigger),
        bool(body.snapshotCaptured),
        bool(body.audioCaptured),
        nullable(body.snapshotCloudUrl),
        nullable(body.audioCloudUrl),
        bool(body.therapistReviewed),
        nullable(body.therapistNote)
      ]
    );
    res.status(201).json({ ok: true, affectedRows: result.affectedRows });
  } catch (error) {
    next(error);
  }
}

module.exports = { eventValidators, uploadWellnessEvent };
