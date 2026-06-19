const db = require("../db");
const { exportFileName, streamCsv } = require("../utils/csvExport");

async function exportCsv(req, res, next) {
  try {
    const rows = await loadCsvRows({
      userId: req.params.userId,
      from: req.query.from,
      to: req.query.to
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${exportFileName()}"`);
    streamCsv(res, rows.map(formatCsvTime));
  } catch (error) {
    next(error);
  }
}

async function loadCsvRows({ userId, from, to }) {
  const params = [];
  const filters = [];

  if (userId) {
    filters.push("sr.user_id = ?");
    params.push(userId);
  }
  if (from) {
    filters.push("sr.timestamp >= ?");
    params.push(new Date(`${from}T00:00:00Z`).getTime());
  }
  if (to) {
    filters.push("sr.timestamp <= ?");
    params.push(new Date(`${to}T23:59:59Z`).getTime());
  }

  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  return db.query(
    `
    SELECT
      sr.timestamp AS recorded_at_ms,
      CASE
        WHEN CHAR_LENGTH(u.user_id) > 6 THEN CONCAT(LPAD(MOD(u.id, 100), 2, '0'), CHAR(97 + MOD(u.id, 26)))
        ELSE u.user_id
      END AS user_id,
      u.user_name,
      u.gender,
      MAX(sr.heart_rate) AS heart_rate,
      MAX(sr.spo2) AS spo2,
      MAX(sr.accelerometer_x) AS accelerometer_x,
      MAX(sr.accelerometer_y) AS accelerometer_y,
      MAX(sr.accelerometer_z) AS accelerometer_z,
      MAX(sr.movement_level) AS movement_level,
      MAX(sr.steps) AS steps,
      MAX(we.snapshot_captured) AS snapshot_captured,
      MAX(we.audio_captured) AS audio_recorded,
      MAX(we.snapshot_cloud_url) AS snapshot_url,
      MAX(we.audio_cloud_url) AS audio_url,
      MAX(sr.ring_connected) AS ring_connected,
      MAX(sr.glasses_connected) AS glasses_connected
    FROM sensor_readings sr
    JOIN users u ON sr.user_id = u.user_id
    LEFT JOIN wellness_events we ON we.id = (
      SELECT inner_we.id
      FROM wellness_events inner_we
      WHERE inner_we.user_id = sr.user_id
        AND inner_we.session_id = sr.session_id
        AND ABS(inner_we.timestamp - sr.timestamp) <= 120000
      ORDER BY ABS(inner_we.timestamp - sr.timestamp), inner_we.timestamp DESC
      LIMIT 1
    )
    ${where}
    GROUP BY
      sr.user_id,
      sr.session_id,
      sr.timestamp,
      u.id,
      u.user_id,
      u.user_name,
      u.gender
    ORDER BY sr.timestamp DESC
    `,
    params
  );
}

function formatCsvTime(row) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(new Date(Number(row.recorded_at_ms)));
  const value = (type) => parts.find((part) => part.type === type)?.value || "";

  return {
    ...row,
    date: `${value("day")}-${value("month")}-${value("year")}`,
    time: `${value("hour")}:${value("minute")}:${value("second")}`,
    recorded_at_ms: undefined
  };
}

module.exports = { exportCsv };
