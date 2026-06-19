const router = require("express").Router();
const { syncBatch } = require("../controllers/syncController");

router.post("/batch", syncBatch);

module.exports = router;
