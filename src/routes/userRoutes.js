const router = require("express").Router();
const {
  dashboardValidators,
  getUserDashboard,
  getUsers,
  upsertUser,
  userValidators
} = require("../controllers/userController");

router.get("/", getUsers);
router.post("/", userValidators, upsertUser);
router.get("/:userId/dashboard", dashboardValidators, getUserDashboard);

module.exports = router;
