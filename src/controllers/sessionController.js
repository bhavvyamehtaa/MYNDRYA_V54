const { body } = require("express-validator");
const db = require("../db");
const { nullable, validate } = require("../utils/validation");

const sessionValidators = [
  body("sessionId").isString().notEmpty(),
  body("userId").isString().notEmpty(),
  validate
];

async function upsertSession(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
      `
      INSERT INTO sessions (
        session_id, user_id, session_start_time, session_end_time,
        ring_connection_status, glasses_connection_status
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        session_end_time = VALUES(session_end_time),
        ring_connection_status = VALUES(ring_connection_status),
        glasses_connection_status = VALUES(glasses_connection_status)
      `,
      [
        body.sessionId,
        body.userId,
        nullable(body.sessionStartTime),
        nullable(body.sessionEndTime),
        nullable(body.ringConnectionStatus),
        nullable(body.glassesConnectionStatus)
      ]
    );
    res.status(201).json({ ok: true, affectedRows: result.affectedRows });
  } catch (error) {
    next(error);
  }
}

module.exports = { sessionValidators, upsertSession };
