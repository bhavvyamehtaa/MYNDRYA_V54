const { validationResult } = require("express-validator");

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ errors: result.array() });
  }
  return next();
}

function nullable(value) {
  return value === undefined || value === "" ? null : value;
}

function bool(value) {
  return value === true || value === 1 || value === "1" || value === "true";
}

module.exports = { validate, nullable, bool };
