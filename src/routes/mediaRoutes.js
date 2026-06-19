const router = require("express").Router();
const { downloadMedia } = require("../controllers/mediaController");

router.get("/:mediaId", downloadMedia);

module.exports = router;
