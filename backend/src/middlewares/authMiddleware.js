
// // const passport = require("passport");

// // const protect = (req, res, next) => {
// //   const middleware = passport.authenticate("jwt", { session: false });
// //   return middleware(req, res, next);
// // };

// // module.exports = { protect };

// // const passport = require("passport");

// // const protect = (req, res, next) => {
// //   passport.authenticate("jwt", { session: false }, (err, user, info) => {
// //     if (err) return res.status(500).json({ message: "Internal server error" });
// //     if (!user) return res.status(401).json({ message: "Unauthorized" });
// //     req.user = user;
// //     next();
// //   })(req, res, next);
// // };

// // module.exports = { protect };

// const passport = require("passport");

// // ✅ Fixed protect middleware with custom callback
// const protect = (req, res, next) => {
//   passport.authenticate("jwt", { session: false }, (err, user, info) => {
//     if (err) {
//       console.error("❌ Passport error:", err);
//       return res.status(500).json({ message: "Internal Server Error" });
//     }
//     if (!user) {
//       console.warn("🚫 Unauthorized access attempt");
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     req.user = user; // Attach user object to request
//     next();
//   })(req, res, next);
// };

// module.exports = { protect };


const passport = require("passport");

const protect = (req, res, next) => {
  passport.authenticate("jwt", { session: false }, (err, user, info) => {
    console.log("🔍 protect() called");
    if (err) {
      console.error("❌ Passport error:", err);
      return res.status(500).json({ message: "Internal Server Error" });
    }

    if (!user) {
      console.warn("🚫 Unauthorized access attempt", info);
      return res.status(401).json({ message: "Unauthorized" });
    }

    console.log("✅ Authenticated user in protect():", user.email);
    req.user = user;
    next();
  })(req, res, next);
};
module.exports = { protect };