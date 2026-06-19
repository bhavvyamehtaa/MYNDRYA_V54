const { body } = require("express-validator");
const db = require("../db");
const { nullable, validate } = require("../utils/validation");

const dashboardValidators = [
  body("userId").isString().notEmpty(),
  body("sessionId").isString().notEmpty(),
  body("lastUpdated").isInt(),
  validate
];

async function uploadDashboardSummary(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
      `
      INSERT INTO dashboard_summaries (
        user_id, session_id, current_status, total_anxiety_triggers_today,
        total_stress_triggers_today, total_snapshots_captured, average_heart_rate,
        lowest_spo2, highest_movement_spike, total_active_minutes, last_updated
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        body.userId,
        body.sessionId,
        nullable(body.currentStatus),
        nullable(body.totalAnxietyTriggersToday) || 0,
        nullable(body.totalStressTriggersToday) || 0,
        nullable(body.totalSnapshotsCaptured) || 0,
        nullable(body.averageHeartRate),
        nullable(body.lowestSpo2),
        nullable(body.highestMovementSpike),
        nullable(body.totalActiveMinutes) || 0,
        body.lastUpdated
      ]
    );
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) {
    next(error);
  }
}

module.exports = { dashboardValidators, uploadDashboardSummary };
