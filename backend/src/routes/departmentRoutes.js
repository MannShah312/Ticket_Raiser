const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { getDepartmentMembers, getAllDepartments } = require("../controllers/departmentControllers");

// ✅ Protected route
router.get("/:deptName/members", protect, getDepartmentMembers);
router.get("/", protect, getAllDepartments);

module.exports = router;