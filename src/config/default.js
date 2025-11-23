require("dotenv").config();

const config = {
  db: {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || "yettel",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "your_password_here",
  },
  jwtSecret: process.env.JWT_SECRET || "your_jwt_secret",
};

module.exports = config;
