const { sequelize } = require("../../src/config/db");

// Setup test database
const setupTestDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // Drops and recreates tables
  } catch (error) {
    console.error("Test DB setup failed:", error);
    throw error;
  }
};

// Teardown test database
const teardownTestDB = async () => {
  try {
    await sequelize.close();
  } catch (error) {
    console.error("Test DB teardown failed:", error);
    throw error;
  }
};

// Clear all tables
const clearDatabase = async () => {
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, force: true });
  }
};

module.exports = {
  setupTestDB,
  teardownTestDB,
  clearDatabase,
};
