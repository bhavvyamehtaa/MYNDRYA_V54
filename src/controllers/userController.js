const { body, param } = require("express-validator");
const db = require("../db");
const { nullable, validate } = require("../utils/validation");

const userValidators = [
  body("userId").isString().notEmpty(),
  body("userName").isString().notEmpty(),
  body("age").optional({ nullable: true }).isInt({ min: 0, max: 130 }),
  validate
];

async function upsertUser(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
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
        body.userId,
        body.userName,
        nullable(body.age),
        nullable(body.gender),
        nullable(body.deviceId),
        nullable(body.phoneModel),
        nullable(body.appVersion)
      ]
    );
    res.status(201).json({ ok: true, affectedRows: result.affectedRows });
  } catch (error) {
    next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const users = await db.query("SELECT * FROM users ORDER BY created_at DESC");
    res.json({ ok: true, users });
  } catch (error) {
    next(error);
  }
}

const dashboardValidators = [param("userId").isString().notEmpty(), validate];

async function getUserDashboard(req, res, next) {
  try {
    const { userId } = req.params;
    const users = await db.query("SELECT * FROM users WHERE user_id = ?", [userId]);
    if (!users.length) return res.status(404).json({ error: "User not found." });

    const [latestSummary] = await db.query(
      "SELECT * FROM dashboard_summaries WHERE user_id = ? ORDER BY last_updated DESC, created_at DESC LIMIT 1",
      [userId]
    );
    const [latestReading] = await db.query(
      "SELECT * FROM sensor_readings WHERE user_id = ? ORDER BY timestamp DESC LIMIT 1",
      [userId]
    );
    const recentWellnessEvents = await db.query(
      "SELECT * FROM wellness_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT 20",
      [userId]
    );
    const therapistNotes = await db.query(
      "SELECT * FROM therapist_notes WHERE user_id = ? ORDER BY timestamp DESC LIMIT 20",
      [userId]
    );

    res.json({
      ok: true,
      user: users[0],
      latestDashboardSummary: latestSummary || null,
      latestSensorReading: latestReading || null,
      recentWellnessEvents,
      therapistNotes
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  userValidators,
  upsertUser,
  getUsers,
  dashboardValidators,
  getUserDashboard
};
