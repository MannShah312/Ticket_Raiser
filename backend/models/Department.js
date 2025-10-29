const mongoose = require('mongoose');

const DepartmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    description: {
        type: String,
        required: false,
    },
    hod: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
    },
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
}, { timestamps: true
});

module.exports = mongoose.model('Department', DepartmentSchema);