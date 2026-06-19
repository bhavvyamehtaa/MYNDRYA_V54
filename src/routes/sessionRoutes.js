const router = require("express").Router();
const { sessionValidators, upsertSession } = require("../controllers/sessionController");

router.post("/", sessionValidators, upsertSession);

module.exports = router;
