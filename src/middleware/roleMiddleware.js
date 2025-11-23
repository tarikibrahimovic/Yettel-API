const roleCheck = (roles) => {
  return (req, res, next) => {
    // Auth middleware should run before this
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Check if user role is in the allowed roles
    if (roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({
        message:
          "Access denied: You don't have permission to perform this action",
      });
    }
  };
};

module.exports = roleCheck;
