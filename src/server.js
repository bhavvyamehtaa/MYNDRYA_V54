require("dotenv").config();

const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");

const { testConnection } = require("./db");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const healthRoutes = require("./routes/healthRoutes");
const userRoutes = require("./routes/userRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const sensorRoutes = require("./routes/sensorRoutes");
const eventRoutes = require("./routes/eventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const noteRoutes = require("./routes/noteRoutes");
const exportRoutes = require("./routes/exportRoutes");
const syncRoutes = require("./routes/syncRoutes");
const mediaRoutes = require("./routes/mediaRoutes");

const app = express();
const port = process.env.PORT || 8080;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "25mb" }));
app.use(morgan("combined"));

app.use("/api/health", healthRoutes);
app.use("/api/users", userRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/sensor-readings", sensorRoutes);
app.use("/api/wellness-events", eventRoutes);
app.use("/api/dashboard-summary", dashboardRoutes);
app.use("/api/therapist-notes", noteRoutes);
app.use("/api/export", exportRoutes);
app.use("/api/v1/export", exportRoutes);
app.use("/export", exportRoutes);
app.use("/api/v1/sync", syncRoutes);
app.use("/sync", syncRoutes);
app.use("/media", mediaRoutes);
app.use("/api/v1/media", mediaRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, async () => {
  try {
    await testConnection();
    console.log(`Myndraya MySQL Cloud Sync Platform listening on port ${port}`);
  } catch (error) {
    console.error("Server started, but MySQL connection failed:", error.message);
  }
});
