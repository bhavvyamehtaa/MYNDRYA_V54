const router = require("express").Router();
const { eventValidators, uploadWellnessEvent } = require("../controllers/eventController");

router.post("/", eventValidators, uploadWellnessEvent);

module.exports = router;
