const { check, validationResult } = require("express-validator");
const { USER_ROLES } = require("../constants/roles");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const updateUserValidationRules = () => {
  return [
    check("email").optional().isEmail().withMessage("Invalid email format"),
    check("username")
      .optional()
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters"),
    check("firstName")
      .optional()
      .isLength({ min: 1 })
      .withMessage("First name cannot be empty"),
    check("lastName")
      .optional()
      .isLength({ min: 1 })
      .withMessage("Last name cannot be empty"),
    check("password")
      .optional()
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    check("role")
      .optional()
      .isIn(Object.values(USER_ROLES))
      .withMessage(
        `Role must be one of: ${Object.values(USER_ROLES).join(", ")}`
      ),
    (req, res, next) => {
      const updatable = [
        "email",
        "username",
        "firstName",
        "lastName",
        "password",
        "role",
      ];
      const hasAny = updatable.some((f) => req.body[f] !== undefined);
      if (!hasAny) {
        return res
          .status(400)
          .json({ message: "Provide at least one field to update" });
      }
      next();
    },
  ];
};

module.exports = { updateUserValidationRules, validateRequest };
