const mongoose = require('mongoose');

const StatusSchema = new mongoose.Schema({
    title: {
      type: String,
      enum: ["Open", "Assigned", "In Progress", "Resolved", "Closed", "Escalated"],
    },
    color: { 
        type: String, 
        default: "#6b7280" 
    }, // Tailwind gray
    autoCloseAfterHours: { 
        type: Number, 
        default: null 
    },
    active: { 
        type: Boolean, 
        default: true 
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Status", StatusSchema);