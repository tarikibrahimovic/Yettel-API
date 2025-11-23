const User = require("../models/User");
const { USER_ROLES } = require("../constants/roles");

const updateUser = async (req, res) => {
  try {
    const requesterId = req.user.id;
    const targetUserId = req.params.id || requesterId;
    const isAdmin = req.user.role === USER_ROLES.ADMIN;
    const payload = req.body || {};

    if (!isAdmin && requesterId !== targetUserId) {
      return res
        .status(403)
        .json({ message: "You can only update your own profile" });
    }

    if (!isAdmin && payload.role && payload.role !== req.user.role) {
      return res
        .status(403)
        .json({ message: "You are not allowed to change role" });
    }

    const user = await User.findByPk(targetUserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (payload.username && payload.username !== user.username) {
      const existingUsername = await User.findOne({
        where: { username: payload.username },
      });
      if (existingUsername) {
        return res.status(400).json({ message: "Username already in use" });
      }
    }
    if (payload.email && payload.email !== user.email) {
      const existingEmail = await User.findOne({
        where: { email: payload.email },
      });
      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "username",
      "email",
      "password",
      "role",
    ];
    const updateObject = {};
    for (const key of allowedFields) {
      if (payload[key] !== undefined) {
        updateObject[key] = payload[key];
      }
    }

    if (Object.keys(updateObject).length === 0) {
      return res
        .status(400)
        .json({ message: "No valid fields provided for update" });
    }

    await user.update(updateObject); // Hooks handle password hashing.

    const sanitized = user.get({ plain: true });
    delete sanitized.password;
    res.json(sanitized);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "Unique constraint violation" });
    }
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUsers = async (req, res) => {
  try {
    const includeDeleted =
      req.query.includeDeleted === "true" && req.user.role === USER_ROLES.ADMIN;

    let queryOptions = {
      attributes: { exclude: ["password"] },
    };

    if (includeDeleted) {
      queryOptions.where = {};
    }

    const users = await User.findAll(queryOptions);
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isDeleted && req.user.role !== USER_ROLES.ADMIN) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const softDeleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.id === adminId) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account" });
    }

    await user.update({
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: adminId,
    });

    res.json({ message: "User successfully deleted" });
  } catch (error) {
    console.error("Error soft deleting user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  updateUser,
  getUsers,
  getUserById,
  softDeleteUser,
};
