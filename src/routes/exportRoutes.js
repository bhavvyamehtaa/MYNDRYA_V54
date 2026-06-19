const router = require("express").Router();
const { exportCsv } = require("../controllers/exportController");

router.get("/csv", exportCsv);
router.get("/csv/:userId", exportCsv);
router.get("/all.csv", exportCsv);

module.exports = router;
