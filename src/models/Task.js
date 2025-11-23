const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");
const BaseModel = require("./BaseModel");

class Task extends BaseModel {}

Task.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Task",
    timestamps: true,
  }
);

User.hasMany(Task, { foreignKey: "userId" });
Task.belongsTo(User, { foreignKey: "userId" });

module.exports = Task;
