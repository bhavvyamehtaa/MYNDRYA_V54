const router = require("express").Router();
const { addTherapistNote, noteValidators } = require("../controllers/noteController");

router.post("/", noteValidators, addTherapistNote);

module.exports = router;
