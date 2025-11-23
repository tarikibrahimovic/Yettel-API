const Task = require("../models/Task");
const { USER_ROLES } = require("../constants/roles");

exports.createTask = async (req, res) => {
  try {
    if (req.user.role === USER_ROLES.ADMIN) {
      return res.status(403).json({ message: "Admins cannot create tasks" });
    }
    const { body } = req.body;
    const task = await Task.create({ body, userId: req.user.id });
    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = parseInt(req.query.pageSize, 10) || 10;
    const orderParam = (req.query.order || "desc").toLowerCase();
    const orderDirection = orderParam === "asc" ? "ASC" : "DESC";

    const where =
      req.user.role === USER_ROLES.ADMIN ? {} : { userId: req.user.id };

    const { rows, count } = await Task.findAndCountAll({
      where,
      order: [["createdAt", orderDirection]],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });

    res.json({
      page,
      pageSize,
      total: count,
      totalPages: Math.ceil(count / pageSize),
      order: orderDirection,
      data: rows,
    });
  } catch (error) {
    console.error("Error listing tasks:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { body } = req.body;

    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.user.role === USER_ROLES.BASIC && task.userId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only update your own tasks" });
    }

    await task.update({ body });
    res.json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    if (req.user.role === USER_ROLES.BASIC && task.userId !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    res.status(500).json({ message: "Server error" });
  }
};
