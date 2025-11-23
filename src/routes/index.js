const express = require("express");
const router = express.Router();
const authRoutes = require("./api/auth");
const userRoutes = require("./api/users");
const taskRoutes = require("./api/tasks");

// Mount API routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/tasks", taskRoutes);

// Export the router, not the module
module.exports = router;
