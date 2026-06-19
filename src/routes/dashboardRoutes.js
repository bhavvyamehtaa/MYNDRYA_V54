const router = require("express").Router();
const { dashboardValidators, uploadDashboardSummary } = require("../controllers/dashboardController");

router.post("/", dashboardValidators, uploadDashboardSummary);

module.exports = router;
