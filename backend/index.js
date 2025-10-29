// shri 
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const http = require('http');
const passport = require('passport');
const bodyParser = require('body-parser');
const redisClient = require('./utils/redisClient');
const User = require("./models/User");
var JwtStrategy = require('passport-jwt').Strategy,
    ExtractJwt = require('passport-jwt').ExtractJwt;
require('dotenv').config();
const port = 8000;
const { initSocket } = require("./utils/socket");

const authRoutes = require('./src/routes/authRoutes');
const ticketRoutes = require('./src/routes/ticketRoutes');
const departmentRoutes = require('./src/routes/departmentRoutes');

app.use(bodyParser.json());
const cors = require('cors');
app.use(cors());

app.get('/', (req, res) => {
    res.send('Hello World!');
});
const server = http.createServer(app);

mongoose.
    connect(
        "mongodb+srv://Mann_Shah:" + 
        process.env.MONGO_EVENT +
        "@cluster1.3iwwkt2.mongodb.net/SSdb?retryWrites=true&w=majority"
    )
    .then((x) => {
        console.log("Connected to mongoDB");
    })
    .catch((err) => {   
        console.log("Error connecting to mongoDB", err);
    });    

// let opts = {}
// opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
// opts.secretOrKey = process.env.JWT_SECRET_EVENT;

// passport.use(
//     new JwtStrategy(opts, async function (jwt_payload, done) {
//         console.log("🧩 Decoded JWT payload:", jwt_payload);
//         try {
//             const userId = jwt_payload.identifier || jwt_payload.id || jwt_payload._id;
//             const user = await User.findById(userId).populate("department");
//             if (user) {
//                 return done(null, user);
//             } else {
//                 return done(null, false);
//                 // or you could create a new account
//             }
//         } catch (err) {
//             return done(err, false);
//         }
//     })
// );


let opts = {};
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
opts.secretOrKey = process.env.JWT_SECRET_EVENT;

passport.use(
  new JwtStrategy(opts, async (jwt_payload, done) => {
    console.log("🧩 Decoded JWT payload in strategy:", jwt_payload);

    try {
      const userId = jwt_payload.identifier || jwt_payload.id || jwt_payload._id;

      if (!userId) {
        console.warn("❗ Missing user identifier in JWT payload");
        return done(null, false);
      }

      const user = await User.findById(userId).populate("department");

      if (!user) {
        console.warn("❌ No user found in DB for ID:", userId);
        return done(null, false);
      }

      console.log("✅ Passport strategy found user:", user.email);
      return done(null, user);
    } catch (err) {
      console.error("❌ Passport Strategy error:", err);
      return done(err, false);
    }
  })
);

app.use(express.json());
app.use(passport.initialize());

// ========= Socket.IO ==========
initSocket(server);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Something broke!");
});

app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);
app.use('/departments', departmentRoutes);

app.listen(port, () => {
    console.log("App is running at port : " + port);
});