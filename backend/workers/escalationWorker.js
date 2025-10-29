const { Worker } = require("bullmq");
const Ticket = require("../models/Tickets");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { getIO, getOnlineUsers } = require("../utils/socket");
const { default: mongoose } = require("mongoose");

const worker = new Worker(
  "escalationQueue",
  async (job) => {
    const { ticketId } = job.data;
    console.log(`Checking escalation for ticket: ${ticketId}`);

    const ticket = await Ticket.findById(ticketId)
      .populate("department assignedTo status");

    if (!ticket) return console.log(`Ticket not found: ${ticketId}`);
    if (["Resolved", "Closed"].includes(ticket.status.title))
      return console.log(`Ticket "${ticket.title}" already closed/resolved`);

    const roleHierarchy = [
      "junior associate",
      "senior associate",
      "manager",
      "HOD"
    ];

    // Handle unassigned tickets → auto-assign to HOD after SLA
    if (!ticket.assignedTo) {
      const hod = await User.findOne({
        role: "HOD",
        department: ticket.department._id,
      });
      if (hod) {
        ticket.assignedTo = hod._id;
        ticket.isEscalated = true;
        ticket.escalationLevel = 3;
        await ticket.save();

        const notif = await Notification.create({
          user: hod._id,
          type: "ASSIGNED",
          message: `Unassigned ticket "${ticket.title}" auto-assigned to you.`,
          meta: { ticketId: ticket._id },
        });

        // Realtime notification
          try {
            const io = getIO();
            const onlineUsers = getOnlineUsers();
            const socketId = onlineUsers.get(hod._id.toString());
            if (socketId) {
              io.to(socketId).emit("notification", notif);
              console.log(`Sent real-time auto-assign to HOD (${socketId})`);
            }
          } catch (e) {
            console.log("ℹ️ Socket.IO not initialized in worker (skipping emit).");
          }

          console.log(`📌 "${ticket.title}" auto-assigned to HOD.`);
        }
        return;
      }

    // Check SLA time
    const hoursPassed = (Date.now() - ticket.createdAt) / (1000 * 60 * 60);
    if (hoursPassed < ticket.slaHours) {
      return console.log(`⏳ Ticket "${ticket.title}" within SLA.`);
    }

    // Find next escalation level
    const currentAssignee = await User.findById(ticket.assignedTo);
    const currentIndex = roleHierarchy.indexOf(currentAssignee.role);
    const nextRole = roleHierarchy[currentIndex + 1] || "admin";

    const nextAssignee = await User.findOne({
      role: nextRole,
      department: ticket.department._id,
    });

    if (!nextAssignee) return console.log(`No next role: ${nextRole}`);

    // Update ticket
    ticket.assignedTo = nextAssignee._id;
    ticket.escalationLevel += 1;
    ticket.isEscalated = true;
    await ticket.save();

    // Notification creation
    const notif = await Notification.create({
      user: nextAssignee._id,
      type: "ESCALATED",
      message: `Ticket "${ticket.title}" has been escalated to you (${nextRole}).`,
      meta: { ticketId: ticket._id },
    });

    // Send real-time notification
    try {
      const io = getIO();
      const onlineUsers = getOnlineUsers();
      const socketId = onlineUsers.get(nextAssignee._id.toString());
      if (socketId) {
        io.to(socketId).emit("notification", notif);
      }
} catch (e) {
  console.log("ℹ️ Socket.IO not initialized in worker");
}

    console.log(`Escalated "${ticket.title}" → ${nextRole}`);
  },
  { connection: { host: "127.0.0.1", port: 6379 } }
);

worker.on("completed", (job) =>
  console.log(`Escalation job done for ${job.data.ticketId}`)
);
worker.on("failed", (job, err) =>
  console.error(`Escalation failed for ${job.data.ticketId}`, err)
);
module.exports = worker;