// const Ticket = require("../../models/Tickets");
// const Department = require("../../models/Department");
// const Status = require("../../models/Status");
// const redisClient = require("../../utils/redisClient");
// const { escalationQueue } = require("../../utils/queue");

// const roleHierarchy = [
//   "junior associate",
//   "senior associate",
//   "manager",
//   "HOD",
//   "admin",
// ];

// // 🎫 Create Ticket
// const createTicket = async (req, res) => {
//   try {
//     const { title, description, department, priority, attachments } = req.body;
//     if (!title || !department)
//       return res.status(400).json({ message: "Title and department required" });

//     let deptDoc = await Department.findOne({
//       $or: [{ _id: department }, { name: new RegExp("^" + department + "$", "i") }],
//     });
//     if (!deptDoc)
//       return res.status(404).json({ message: "Department not found" });

//     let status = await Status.findOne({ title: "Open" });
//     if (!status) status = await Status.create({ title: "Open", color: "#10b981" });

//     const level = roleHierarchy.indexOf(req.user.role);

//     const newTicket = await Ticket.create({
//       title,
//       description,
//       department: deptDoc._id,
//       createdBy: req.user._id,
//       priority: priority || "Low",
//       status: status._id,
//       attachments: attachments || [],
//       isEscalated: false,
//       escalationLevel: level === -1 ? 0 : level,
//       slaHours: 24,
//     });

//     await redisClient.del(`dept:tickets:${deptDoc._id}`);

//     // Schedule escalation job
//     await escalationQueue.add(
//       "checkTicketSLA",
//       { ticketId: newTicket._id },
//       {
//         delay: newTicket.slaHours * 60 * 60 * 1000, // after SLA
//         attempts: 3,
//       }
//     );

//     res.status(201).json({
//       message: "Ticket created and escalation scheduled ✅",
//       ticket: {
//         id: newTicket._id,
//         title: newTicket.title,
//         department: deptDoc.name,
//         priority: newTicket.priority,
//         status: status.title,
//       },
//     });
//   } catch (err) {
//     console.error("Ticket creation failed:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// };

// module.exports = { createTicket };


const mongoose = require("mongoose");
const Ticket = require("../../models/Tickets");
const Department = require("../../models/Department");
const User = require("../../models/User");
const Status = require("../../models/Status");
const Notification = require("../../models/Notification");
const redisClient = require("../../utils/redisClient");
const { escalationQueue } = require("../../utils/queue");
const { getIO, getOnlineUsers } = require("../../utils/socket");

const roleHierarchy = [
  "junior associate",
  "senior associate",
  "manager",
  "HOD",
  "admin",
];

const createTicket = async (req, res) => {
  try {
    const { title, description, department, priority, attachments } = req.body;

    if (!title || !department)
      return res.status(400).json({ message: "Title and department required" });

    // ✅ Find department by ID or name
    let deptDoc;
    if (mongoose.Types.ObjectId.isValid(department)) {
      deptDoc = await Department.findById(department);
    } else {
      deptDoc = await Department.findOne({
        name: new RegExp("^" + department + "$", "i"),
      });
    }

    if (!deptDoc)
      return res.status(404).json({ message: "Target department not found" });

    // ✅ Ensure "Open" status exists
    let status = await Status.findOne({ title: "Open" });
    if (!status)
      status = await Status.create({ title: "Open", color: "#10b981" });

    // ✅ Determine escalation level based on role
    const level = roleHierarchy.indexOf(req.user.role || "junior associate");

    // ✅ Automatically derive raisedByDepartment from logged-in user
    const raisedByDept = req.user.department || null;

    // ✅ Create new ticket
    const newTicket = await Ticket.create({
      title,
      description,
      department: deptDoc._id,   // Target department
      raisedByDepartment: raisedByDept, // Source department
      createdBy: req.user._id,
      priority: priority || "Low",
      status: status._id,
      attachments: attachments || [],
      isEscalated: false,
      escalationLevel: level === -1 ? 0 : level,
      slaHours: 24,
    });

    // ✅ Clear cache for that department (Redis)
    await redisClient.del(`dept:tickets:${deptDoc._id}`);

    // ✅ Schedule SLA Escalation job
    await escalationQueue.add(
      "checkTicketSLA",
      { ticketId: newTicket._id },
      {
        delay: newTicket.slaHours * 60 * 60 * 1000, // after SLA
        attempts: 3,
      }
    );

    // ✅ Response
    res.status(201).json({
      message: "Ticket created successfully and escalation scheduled ✅",
      ticket: {
        id: newTicket._id,
        title: newTicket.title,
        raisedByDepartment: raisedByDept,
        targetDepartment: deptDoc.name,
        priority: newTicket.priority,
        status: status.title,
      },
    });
  } catch (err) {
    console.error("Ticket creation failed:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ===============================
// 🎫 Get All Tickets Raised by Logged-in User
// ===============================
// const getMyTickets = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     // Fetch all tickets created by the logged-in user
//     const tickets = await Ticket.find({ createdBy: userId })
//       .populate("department", "name")
//       .populate("status", "title color")
//       .populate("assignedTo", "name email role")
//       .sort({ createdAt: -1 });

//     // Prepare quick stats
//     const totalTickets = tickets.length;
//     const openTickets = tickets.filter((t) => t.status?.title === "Open").length;
//     const closedTickets = tickets.filter((t) => t.status?.title === "Closed").length;
//     const escalatedTickets = tickets.filter((t) => t.isEscalated).length;

//     res.status(200).json({
//       message: "User tickets fetched successfully ✅",
//       totalTickets,
//       openTickets,
//       closedTickets,
//       escalatedTickets,
//       tickets,
//     });
//   } catch (err) {
//     console.error("Error fetching user's tickets:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   }
// };

// ===============================
// 🎫 Get All Tickets Raised by Logged-in User (with user details)
// ===============================
const getMyTickets = async (req, res) => {
  try {
    const user = req.user; // user already populated by passport middleware

    // Fetch all tickets created by the logged-in user
    const tickets = await Ticket.find({ createdBy: user._id })
      .populate("department", "name")
      .populate("status", "title color")
      .populate("assignedTo", "name email role department")
      .sort({ createdAt: -1 });

    // Quick stats
    const totalTickets = tickets.length;
    const openTickets = tickets.filter((t) => t.status?.title === "Open").length;
    const closedTickets = tickets.filter((t) => t.status?.title === "Closed").length;
    const escalatedTickets = tickets.filter((t) => t.isEscalated).length;

    // Return user info + tickets
    res.status(200).json({
      message: "User tickets fetched successfully ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department?.name || "N/A",
      },
      stats: {
        totalTickets,
        openTickets,
        closedTickets,
        escalatedTickets,
      },
      tickets,
    });
  } catch (err) {
    console.error("Error fetching user's tickets:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ===============================
// 🎯 Assign Ticket (HOD/Admin only)
// ===============================
const assignTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { assignedTo } = req.body; // userId of the assignee
    const currentUser = req.user;

    // 1️⃣ Fetch ticket and populate department info
    const ticket = await Ticket.findById(ticketId).populate("department");
    if (!ticket)
      return res.status(404).json({ message: "Ticket not found ❌" });

    // 2️⃣ Check current user's role
    if (currentUser.role !== "HOD" && currentUser.role !== "admin") {
      return res.status(403).json({
        message: "Access denied ❌ — Only HOD or Admin can assign tickets",
      });
    }

    // 3️⃣ Ensure HOD belongs to same department as ticket
    if (
      currentUser.role !== "admin" &&
      ticket.department._id.toString() !== currentUser.department._id.toString()
    ) {
      return res.status(403).json({
        message:
          "Cannot assign tickets outside your department ❌",
      });
    }

    // 4️⃣ Validate assigned user
    const assignee = await User.findById(assignedTo).populate("department");
    if (!assignee)
      return res.status(404).json({ message: "Assigned user not found ❌" });

    // Check if assignee belongs to the same department
    if (
      assignee.department._id.toString() !== ticket.department._id.toString()
    ) {
      return res.status(400).json({
        message:
          "Assigned user must be in the same department as the ticket ❌",
      });
    }

    // 5️⃣ Update the ticket assignment
    ticket.assignedTo = assignee._id;
    ticket.status = ticket.status; // keep same status
    ticket.lastUpdatedAt = Date.now();
    await ticket.save();

    // 6️⃣ Invalidate Redis cache for department tickets
    await redisClient.del(`dept:tickets:${ticket.department._id}`);

    // 7️⃣ Create a notification
    const notif = await Notification.create({
  user: assignee._id,
  type: "ASSIGNED", // 🟢 Top-level field, required
  message: `You have been assigned a new ticket: "${ticket.title}"`,
  meta: { ticketId: ticket._id },
});


    // 8️⃣ Send real-time notification via Socket.io
    try {
      const io = getIO();
      const onlineUsers = getOnlineUsers();
      const socketId = onlineUsers.get(assignee._id.toString());
      if (socketId) {
        io.to(socketId).emit("notification", notif);
        console.log(`📡 Sent realtime assignment notification to ${assignee.name}`);
      }
    } catch (err) {
      console.log("ℹ️ Socket.IO not initialized, skipping realtime emit.");
    }

    res.status(200).json({
      message: `Ticket successfully assigned to ${assignee.name} ✅`,
      ticket: {
        id: ticket._id,
        title: ticket.title,
        department: ticket.department.name,
        assignedTo: {
          name: assignee.name,
          email: assignee.email,
          role: assignee.role,
        },
      },
    });
  } catch (err) {
    console.error("Error assigning ticket:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ===============================
// 🎯 Get All Tickets Assigned to Logged-in User
// ===============================
const getAssignedTickets = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all tickets where this user is the assignee
    const tickets = await Ticket.find({ assignedTo: userId })
      .populate("createdBy", "name email role")
      .populate("department", "name")
      .populate("status", "title color")
      .sort({ updatedAt: -1 });

    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status?.title === "Open").length;
    const closedTickets = tickets.filter(t => t.status?.title === "Closed").length;
    const escalatedTickets = tickets.filter(t => t.isEscalated).length;

    res.status(200).json({
      message: "Assigned tickets fetched successfully ✅",
      totalTickets,
      openTickets,
      closedTickets,
      escalatedTickets,
      tickets,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        department: req.user.department?.name || req.user.department,
      },
    });
  } catch (err) {
    console.error("Error fetching assigned tickets:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ===============================
// 🏢 Get All Tickets Assigned to User's Department (All Roles)
// ===============================
const getDepartmentTickets = async (req, res) => {
  try {
    const user = req.user;

    // 1️⃣ Find department of the logged-in user
    const department = await Department.findById(user.department);
    if (!department) {
      return res.status(404).json({ message: "Your department not found ❌" });
    }

    // 2️⃣ Check Redis cache first
    const cacheKey = `dept:tickets:${department._id}`;
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      console.log("📦 Serving department tickets from Redis cache");
      return res.status(200).json(JSON.parse(cachedData));
    }

    // 3️⃣ Fetch all tickets belonging to this department
    const tickets = await Ticket.find({ department: department._id })
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .populate("status", "title color")
      .sort({ updatedAt: -1 });

    // 4️⃣ Prepare summary and response
    const summary = {
      totalTickets: tickets.length,
      openTickets: tickets.filter(t => t.status?.title === "Open").length,
      closedTickets: tickets.filter(t => t.status?.title === "Closed").length,
      escalatedTickets: tickets.filter(t => t.isEscalated).length,
    };

    const response = {
      message: `Tickets for ${department.name} department fetched successfully ✅`,
      department: department.name,
      userRole: user.role,
      summary,
      tickets,
    };

    // 5️⃣ Cache the response for 5 minutes
    await redisClient.setEx(cacheKey, 300, JSON.stringify(response));

    res.status(200).json(response);
  } catch (err) {
    console.error("Error fetching department tickets:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const closeTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const ticket = req.ticket; // Already attached by middleware

    // Check if user is the assigned person
    const assignedUserId = ticket.assignedTo?._id?.toString() || ticket.assignedTo?.toString();
    const currentUserId = req.user._id.toString();

    if (assignedUserId !== currentUserId) {
      return res.status(403).json({ 
        message: "Only the assigned user can close this ticket" 
      });
    }

    // Check if ticket is already closed
    if (ticket.status.title === "Closed") {
      return res.status(400).json({ 
        message: "Ticket is already closed" 
      });
    }

    // Get "Closed" status
    const Status = require("../../models/Status");
    const closedStatus = await Status.findOne({ title: "Closed" });
    
    if (!closedStatus) {
      return res.status(500).json({ 
        message: "Closed status not found in system" 
      });
    }

    // Update ticket status
    ticket.status = closedStatus._id;
    ticket.closedAt = new Date();
    ticket.closedBy = req.user._id;
    await ticket.save();

    // Populate and return updated ticket
    const updatedTicket = await Ticket.findById(ticket._id)
      .populate("department", "name")
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email role")
      .populate("status", "title");

    console.log(`✅ Ticket "${ticket.title}" closed by ${req.user.name}`);

    res.status(200).json({
      message: "Ticket closed successfully ✅",
      ticket: updatedTicket,
    });
  } catch (err) {
    console.error("Close Ticket Error:", err);
    res.status(500).json({ message: "Error closing ticket" });
  }
};

module.exports = { createTicket, getMyTickets, assignTicket, getAssignedTickets, getDepartmentTickets, closeTicket };