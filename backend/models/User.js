const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['junior associate', 'senior associate', 'manager', 'HOD', 'admin'],
        default: 'junior associate',
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    reportsTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
    },

}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);