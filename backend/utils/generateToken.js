const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign(
    {
      identifier: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    },
    process.env.JWT_SECRET_EVENT,
    { expiresIn: "1h" }
  );
};

module.exports = generateToken;