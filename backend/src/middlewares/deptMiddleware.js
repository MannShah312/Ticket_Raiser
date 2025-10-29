// 🧭 Department Restriction Middleware
exports.restrictDepartment = (req, res, next) => {
  try {
    const userDeptId =
      req.user.department?._id?.toString() || req.user.department?.toString();

    const targetDeptId =
      req.params.deptId ||
      req.body.department ||
      req.query.department;

    // Admin can bypass
    if (req.user.role === "admin") return next();

    if (!userDeptId || !targetDeptId) {
      return res.status(400).json({ message: "Department info missing" });
    }

    if (userDeptId !== targetDeptId) {
      return res
        .status(403)
        .json({ message: "Access denied: cross-department access not allowed" });
    }

    next();
  } catch (err) {
    console.error("Department Restriction Error:", err);
    res.status(500).json({ message: "Error validating department access" });
  }
};