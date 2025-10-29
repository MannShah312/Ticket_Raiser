const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const ticketController = require("../controllers/ticketControllers");

router.post("/create", protect, ticketController.createTicket);
router.get("/my", protect, ticketController.getMyTickets);
router.put("/assign/:ticketId", protect, authorizeRoles("HOD", "admin"), ticketController.assignTicket);
router.get("/assigned", protect, ticketController.getAssignedTickets);
router.get("/department", protect, ticketController.getDepartmentTickets);
router.put("/close/:ticketId", protect, ticketController.closeTicket);


module.exports = router;