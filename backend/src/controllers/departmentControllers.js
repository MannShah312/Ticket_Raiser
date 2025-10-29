const Department = require("../../models/Department");
const User = require("../../models/User");
const Ticket = require("../../models/Tickets");
const redisClient = require("../../utils/redisClient");

const getDepartmentMembers = async (req, res) => {
  try {
    const { deptName } = req.params;

    // Find department by name (case insensitive)
    const department = await Department.findOne({
      name: new RegExp("^" + deptName + "$", "i"),
    }).populate({
      path: "members",
      select: "name email role createdAt",
    });

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.status(200).json({
      message: `Members of ${department.name} department`,
      hod: department.hod || null,
      totalMembers: department.members.length,
      members: department.members,
    });
  } catch (err) {
    console.error("Error fetching department members:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// 🏢 Get All Departments
const getAllDepartments = async (req, res) => {
  try {
    // Check Redis cache first
    const cachedDepartments = await redisClient.get("departments:all");
    if (cachedDepartments) {
      console.log("✅ Serving departments from Redis cache");
      return res
        .status(200)
        .json({ message: "Departments fetched successfully ✅", departments: JSON.parse(cachedDepartments) });
    }

    // Fetch all departments with their HOD and member count
    const departments = await Department.find()
      .populate("hod", "name email role")
      .populate("members", "name email role");

    // Transform data for frontend
    const formattedDepartments = departments.map((dept) => ({
      id: dept._id,
      name: dept.name,
      description: dept.description || "",
      hod: dept.hod
        ? { name: dept.hod.name, email: dept.hod.email, role: dept.hod.role }
        : null,
      totalMembers: dept.members?.length || 0,
      createdAt: dept.createdAt,
    }));

    // Cache in Redis for 10 minutes
    await redisClient.setEx("departments:all", 600, JSON.stringify(formattedDepartments));

    res.status(200).json({
      message: "Departments fetched successfully ✅",
      departments: formattedDepartments,
    });
  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


module.exports = { getDepartmentMembers, getAllDepartments };