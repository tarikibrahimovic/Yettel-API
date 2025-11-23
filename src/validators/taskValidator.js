const { check, validationResult } = require("express-validator");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const createTaskValidationRules = () => [
  check("body", "Task body is required").not().isEmpty(),
];

const updateTaskValidationRules = () => [
  check("body", "Task body is required").not().isEmpty(),
];

module.exports = {
  validateRequest,
  createTaskValidationRules,
  updateTaskValidationRules,
};
