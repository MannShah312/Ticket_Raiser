// 🧩 Role-Based Access Middleware
exports.authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized - User not found" });
    }

    const userRole = req.user.role;
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: `Access denied for role: ${userRole}. Allowed roles: ${allowedRoles.join(", ")}`,
      });
    }
    next();
  };
};