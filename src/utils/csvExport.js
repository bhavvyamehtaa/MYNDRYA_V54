const { format } = require("@fast-csv/format");

const CSV_COLUMNS = [
  "date",
  "time",
  "user_id",
  "user_name",
  "gender",
  "heart_rate",
  "spo2",
  "accelerometer_x",
  "accelerometer_y",
  "accelerometer_z",
  "movement_level",
  "steps",
  "snapshot_captured",
  "audio_recorded",
  "snapshot_url",
  "audio_url",
  "ring_connected",
  "glasses_connected"
];

function exportFileName(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `myndraya_all_users_dashboard_export_${yyyy}_${mm}_${dd}.csv`;
}

function streamCsv(res, rows) {
  const stream = format({ headers: CSV_COLUMNS, writeHeaders: true });
  stream.pipe(res);
  rows.forEach((row) => stream.write(row));
  stream.end();
}

module.exports = { CSV_COLUMNS, exportFileName, streamCsv };
