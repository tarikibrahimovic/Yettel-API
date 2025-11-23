const jwt = require("jsonwebtoken");
const config = require("../config/default");

const authMiddleware = (req, res, next) => {
  // Get token from header
  const token = req.header("Authorization");

  // Check if token exists
  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    // Remove Bearer prefix if present
    const tokenValue = token.startsWith("Bearer ")
      ? token.slice(7, token.length)
      : token;

    // Verify token
    const decoded = jwt.verify(tokenValue, config.jwtSecret);

    // Add user from payload
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Token verification error:", err.message);
    return res.status(401).json({ message: "Token is not valid" });
  }
};

module.exports = authMiddleware;
