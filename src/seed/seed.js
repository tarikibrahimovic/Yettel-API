require("dotenv").config();
const { sequelize } = require("../config/db");
const User = require("../models/User");
const Task = require("../models/Task");
const { USER_ROLES } = require("../constants/roles");

const seedDatabase = async () => {
  try {
    console.log("Starting database seed...");

    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync({ alter: true });
    console.log("Tables synchronized");

    let admin = await User.findOne({ where: { email: "admin@example.com" } });
    if (!admin) {
      admin = await User.create({
        firstName: "Admin",
        lastName: "User",
        username: "admin",
        email: "admin@example.com",
        password: "admin123",
        role: USER_ROLES.ADMIN,
      });
      console.log(
        "Admin user created (email: admin@example.com, password: admin123)"
      );
    } else {
      console.log("Admin user already exists, skipping");
    }

    let testUser1 = await User.findOne({
      where: { email: "john@example.com" },
    });
    if (!testUser1) {
      testUser1 = await User.create({
        firstName: "John",
        lastName: "Doe",
        username: "john_doe",
        email: "john@example.com",
        password: "password123",
        role: USER_ROLES.BASIC,
      });
      console.log(
        "Test user 1 created (email: john@example.com, password: password123)"
      );
    } else {
      console.log("Test user 1 already exists, skipping");
    }

    let testUser2 = await User.findOne({
      where: { email: "jane@example.com" },
    });
    if (!testUser2) {
      testUser2 = await User.create({
        firstName: "Jane",
        lastName: "Smith",
        username: "jane_smith",
        email: "jane@example.com",
        password: "password123",
        role: USER_ROLES.BASIC,
      });
      console.log(
        "Test user 2 created (email: jane@example.com, password: password123)"
      );
    } else {
      console.log("Test user 2 already exists, skipping");
    }

    const user1TaskCount = await Task.count({
      where: { userId: testUser1.id },
    });
    if (user1TaskCount === 0) {
      await Task.bulkCreate([
        { body: "Complete the API documentation", userId: testUser1.id },
        { body: "Review pull requests", userId: testUser1.id },
        { body: "Fix bug in authentication", userId: testUser1.id },
        { body: "Write unit tests", userId: testUser1.id },
      ]);
      console.log("Created 4 tasks for user 1 (John)");
    } else {
      console.log(`User 1 already has ${user1TaskCount} tasks, skipping`);
    }

    const user2TaskCount = await Task.count({
      where: { userId: testUser2.id },
    });
    if (user2TaskCount === 0) {
      await Task.bulkCreate([
        { body: "Prepare presentation slides", userId: testUser2.id },
        { body: "Update project dependencies", userId: testUser2.id },
        { body: "Schedule team meeting", userId: testUser2.id },
      ]);
      console.log("Created 3 tasks for user 2 (Jane)");
    } else {
      console.log(`User 2 already has ${user2TaskCount} tasks, skipping`);
    }

    console.log("\nDatabase seeding completed successfully!\n");
    console.log("Summary:");
    console.log("  Admin: admin@example.com / admin123");
    console.log("  User 1: john@example.com / password123 (4 tasks)");
    console.log("  User 2: jane@example.com / password123 (3 tasks)");
    console.log("\nYou can now test the API with these credentials.");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedDatabase();
