// const bcrypt = require("bcryptjs");
// const User = require("../../models/User");
// const Department = require("../../models/Department");
// const generateToken = require("../../utils/generateToken");
// const redisClient = require("../../utils/redisClient");

// // Singup Controller
// exports.signup = async (req, res) => {
//   try {
//     const { name, email, password, role, department } = req.body;

//     // Validate input
//     if (!name || !email || !password) {
//       return res.status(400).json({ message: "Name, email, and password are required" });
//     }

//     // Check Redis
//     const cachedUser = await redisClient.get(`user:${email}`);
//     if (cachedUser) {
//       return res.status(400).json({ message: "User already exists (cached)" });
//     }
//     //Check DB
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(existingUser)); // Cache for 1 hour
//       return res.status(400).json({ message: "User already exists" });
//     }

//     const salt = await bcrypt.genSalt(10);
//     const hashedPassword = await bcrypt.hash(password, salt);

//     // Create user
//     const newUser = await User.create({
//       name,
//       email,
//       password: hashedPassword,
//       role: role || "junior associate",
//       department: department || null,
//     });

//     // Add user to department members
//     if (department) {
//       await Department.findByIdAndUpdate(department, {
//         $addToSet: { members: newUser._id },
//       });
//     }

//     // Generate JWT token
//     const token = generateToken(newUser);

//     // Cache user data in Redis
//     await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(newUser));

//     res.status(201).json({
//       message: "Signup successful ✅",
//       user: {
//         id: newUser._id,
//         name: newUser.name,
//         email: newUser.email,
//         role: newUser.role,
//         department: newUser.department,
//       },
//       token,
//     });
//   } catch (err) {
//     console.error("Signup Error:", err);
//     res.status(500).json({ message: "Internal server error during signup" });
//   }
// };

// // Login Controller
// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // 1️⃣ Basic validation
//     if (!email || !password) {
//       return res.status(400).json({ message: "Email and password are required" });
//     }

//     // 2️⃣ Check Redis cache for user
//     let userData = await redisClient.get(`user:${email}`);
//     let user;

//     if (userData) {
//       user = JSON.parse(userData);
//       console.log("✅ User found in Redis cache");
//     } else {
//       // Fetch from MongoDB if not in Redis
//       user = await User.findOne({ email }).populate("department");
//       if (!user) {
//         return res.status(404).json({ message: "User not found" });
//       }

//       // Cache user for 1 hour
//       await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(user));
//       console.log("User cached in Redis");
//     }

//     // Validate password
//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     // Generate JWT token
//     const token = generateToken(user);

//     // Return user + token
//     res.status(200).json({
//       message: "Login successful ✅",
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         department: user.department,
//       },
//       token,
//     });
//   } catch (err) {
//     console.error("Login Error:", err);
//     res.status(500).json({ message: "Server error during login" });
//   }
// };

const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const Department = require("../../models/Department");
const generateToken = require("../../utils/generateToken");
const redisClient = require("../../utils/redisClient");

// =======================
//  SIGNUP CONTROLLER
// =======================
exports.signup = async (req, res) => {
  try {
    const { name, email, password, role, departmentName } = req.body;

    // Validate input
    if (!name || !email || !password || !departmentName) {
      return res
        .status(400)
        .json({ message: "Name, email, password, and department are required" });
    }

    // Check Redis cache
    const cachedUser = await redisClient.get(`user:${email}`);
    if (cachedUser) {
      return res.status(400).json({ message: "User already exists (cached)" });
    }

    // Check if user exists in DB
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(existingUser));
      return res.status(400).json({ message: "User already exists" });
    }

    // Check department existence
    let department = await Department.findOne({ name: departmentName });
    if (!department) {
      return res.status(400).json({ message: "Department not found" });
    }

    // If role = hod, ensure department has no HOD yet
    if (role === "HOD" && department.hod) {
      return res
        .status(400)
        .json({ message: "This department already has a HOD assigned" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "junior associate",
      department: department._id,
    });

    // If user is HOD, update department record
    if (role === "HOD") {
      department.hod = newUser._id;
      await department.save();
    }

    // Add user to department members list
    await Department.findByIdAndUpdate(department._id, {
      $addToSet: { members: newUser._id },
    });

    // Generate JWT token
    const token = generateToken(newUser);

    // Cache user data in Redis for 1 hour
    await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(newUser));

    res.status(201).json({
      message: "Signup successful ✅",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        department: department.name,
      },
      token,
    });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ message: "Internal server error during signup" });
  }
};

// // =======================
// //  LOGIN CONTROLLER
// // =======================
// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // Basic validation
//     if (!email || !password) {
//       return res.status(400).json({ message: "Email and password are required" });
//     }

//     // Check Redis cache
//     let cachedUser = await redisClient.get(`user:${email}`);
//     let user;

//     if (cachedUser) {
//       user = JSON.parse(cachedUser);
//       console.log("✅ User found in Redis cache");
//     } else {
//       user = await User.findOne({ email }).populate("department");
//       if (!user) {
//         return res.status(404).json({ message: "User not found" });
//       }

//     // Cache for next time
//     const populatedUser = await User.findById(user._id).populate("department");

//     const safeUser = {
//       _id: populatedUser._id,
//       name: populatedUser.name,
//       email: populatedUser.email,
//       role: populatedUser.role,
//       department: populatedUser.department?.name || "N/A",
//       };

//         await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(safeUser));
//         console.log("Safe user cached in Redis");
//         }

//     // Validate password
//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     // Generate JWT token
//     const token = generateToken(user);

//     res.status(200).json({
//       message: "Login successful ✅",
//       user: {
//         id: user._id || user.id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         department: user.department?.name || "N/A",
//       },
//       token,
//     });
//   } catch (err) {
//     console.error("Login Error:", err);
//     res.status(500).json({ message: "Server error during login" });
//   }
// };

// // =======================
// //  LOGIN CONTROLLER (FIXED)
// // =======================
// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // Basic validation
//     if (!email || !password) {
//       return res.status(400).json({ message: "Email and password are required" });
//     }

//     // ✅ Always fetch from DB for login (we need the password hash)
//     // Don't use cache here because cached user won't have password field
//     const user = await User.findOne({ email }).populate("department");
    
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     // Validate password
//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(400).json({ message: "Invalid credentials" });
//     }

//     // Generate JWT token with the full user object from DB
//     const token = generateToken(user);

//     // ✅ Cache user data (without password) for future non-auth queries
//     // Use _id to match MongoDB structure
//     const safeUser = {
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       department: departmentInfo,
//     };
    
//     await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(safeUser));
//     console.log("Safe user cached in Redis (without password)");

//     // Return response
//     res.status(200).json({
//       message: "Login successful ✅",
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         department: departmentInfo.name,
//       },
//       token,
//     });
//   } catch (err) {
//     console.error("Login Error:", err);
//     res.status(500).json({ message: "Server error during login" });
//   }
// };

// =======================
//  LOGIN CONTROLLER (FIXED)
// =======================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // ✅ Always fetch from DB for login (we need the password hash)
    const user = await User.findOne({ email }).populate("department");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // ✅ Extract department name safely
    let deptName = "N/A";
    let deptId = null;
    
    if (user.department) {
      // Check if department is an object (populated) or just an ID
      if (typeof user.department === 'object' && user.department.name) {
        deptName = user.department.name;
        deptId = user.department._id;
      } else if (typeof user.department === 'string') {
        // If it's just an ID string, keep it as is
        deptId = user.department;
      }
    }

    // Generate JWT token
    const token = generateToken(user);

    // ✅ Cache user data (without password)
    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: {
        id: deptId,
        name: deptName
      }
    };
    
    await redisClient.setEx(`user:${email}`, 3600, JSON.stringify(safeUser));
    console.log("Safe user cached in Redis");

    // Return response
    res.status(200).json({
      message: "Login successful ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: deptName
      },
      token,
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error during login" });
  }
};