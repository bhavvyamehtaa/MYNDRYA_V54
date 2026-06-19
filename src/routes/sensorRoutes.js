const router = require("express").Router();
const { sensorValidators, uploadSensorReading } = require("../controllers/sensorController");

router.post("/", sensorValidators, uploadSensorReading);

module.exports = router;
