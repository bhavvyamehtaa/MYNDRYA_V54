const { body } = require("express-validator");
const db = require("../db");
const { bool, nullable, validate } = require("../utils/validation");

const sensorValidators = [
  body("userId").isString().notEmpty(),
  body("sessionId").isString().notEmpty(),
  body("timestamp").isInt(),
  validate
];

async function uploadSensorReading(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
      `
      INSERT INTO sensor_readings (
        user_id, session_id, timestamp, heart_rate, spo2, steps, movement_level,
        accelerometer_x, accelerometer_y, accelerometer_z, fidgeting_detected,
        ring_connected, glasses_connected, ring_battery, glasses_battery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        body.userId,
        body.sessionId,
        body.timestamp,
        nullable(body.heartRate),
        nullable(body.spo2),
        nullable(body.steps),
        nullable(body.movementLevel),
        nullable(body.accelerometerX),
        nullable(body.accelerometerY),
        nullable(body.accelerometerZ),
        bool(body.fidgetingDetected),
        bool(body.ringConnected),
        bool(body.glassesConnected),
        nullable(body.ringBattery),
        nullable(body.glassesBattery)
      ]
    );
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) {
    next(error);
  }
}

module.exports = { sensorValidators, uploadSensorReading };
