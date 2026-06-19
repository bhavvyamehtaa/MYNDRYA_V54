const { body } = require("express-validator");
const db = require("../db");
const { nullable, validate } = require("../utils/validation");

const noteValidators = [
  body("noteId").isString().notEmpty(),
  body("userId").isString().notEmpty(),
  body("note").isString().notEmpty(),
  body("timestamp").isInt(),
  validate
];

async function addTherapistNote(req, res, next) {
  try {
    const body = req.body;
    const result = await db.query(
      `
      INSERT INTO therapist_notes (
        note_id, user_id, therapist_name, note, timestamp
      ) VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        therapist_name = VALUES(therapist_name),
        note = VALUES(note),
        timestamp = VALUES(timestamp)
      `,
      [
        body.noteId,
        body.userId,
        nullable(body.therapistName),
        body.note,
        body.timestamp
      ]
    );
    res.status(201).json({ ok: true, affectedRows: result.affectedRows });
  } catch (error) {
    next(error);
  }
}

module.exports = { noteValidators, addTherapistNote };
