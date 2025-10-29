const mongoose = require("mongoose");

const TicketSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Low",
    },
    status: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Status",
      required: true,
    },
    isEscalated: { 
        type: Boolean, 
        default: false 
    },
    escalationLevel: { 
        type: Number, 
        default: 0 
    }, // 0 = developer, 1 = manager, etc.
    slaHours: { 
        type: Number, 
        default: 24 
    },
    closedAt: { 
      type: Date, 
      default: null 
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    attachments: [
      {
        url: String, // Cloudinary URL
        fileType: String, // image/pdf/etc
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ticket", TicketSchema);