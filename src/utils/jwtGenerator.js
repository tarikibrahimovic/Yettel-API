const jwt = require("jsonwebtoken");
const config = require("../config/default");

const jwtGenerator = (user) => {
  const payload = {
    id: user.id,
    role: user.role,
  };

  return jwt.sign(payload, config.jwtSecret, { expiresIn: "1h" });
};

module.exports = jwtGenerator;
