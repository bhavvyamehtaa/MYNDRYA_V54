const router = require("express").Router();

router.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "Myndraya MySQL Cloud Sync Platform"
  });
});

module.exports = router;
