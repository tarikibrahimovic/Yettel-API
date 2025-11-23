const { Model } = require("sequelize");

// Minimal base entity: relies on Sequelize timestamps via model options.
class BaseModel extends Model {}

module.exports = BaseModel;
