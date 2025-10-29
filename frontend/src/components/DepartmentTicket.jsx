// src/components/DepartmentTicketCard.jsx
import TicketActionsMenu from "./TicketActionsMenu";

const DepartmentTicketCard = ({ ticket, isHOD, onAssignSuccess, departmentMembers }) => {
  // Calculate time left
  const calculateTimeLeft = (createdAt) => {
    const created = new Date(createdAt);
    const now = new Date();
    const deadline = new Date(created.getTime() + 24 * 60 * 60 * 1000);
    const timeLeft = deadline - now;
    
    if (timeLeft <= 0) return { text: "Overdue", color: "text-red-600" };
    
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    
    const timeText = `${hoursLeft}h ${minutesLeft}m left`;
    const color = hoursLeft < 6 ? "text-orange-600" : "text-green-600";
    
    return { text: timeText, color };
  };

  const timeLeft = calculateTimeLeft(ticket.createdAt);

  return (
    <div className="bg-white border-4 border-black rounded-lg p-6 hover:shadow-lg transition-shadow relative">
      {/* Three-dot menu (only for HOD) */}
      <div className="absolute top-4 right-4">
        <TicketActionsMenu
          ticket={ticket}
          isHOD={isHOD}
          onAssignSuccess={onAssignSuccess}
          departmentMembers={departmentMembers}
        />
      </div>

      <div className="flex items-start justify-between mb-3 pr-8">
        <h3 className="text-xl font-bold flex-1">{ticket.title}</h3>
        {ticket.isEscalated && (
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-semibold">
            ESCALATED
          </span>
        )}
      </div>
      
      {ticket.description && (
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{ticket.description}</p>
      )}
      
      <div className="space-y-2 text-gray-700">
        <p>
          <span className="font-semibold">Created by:</span> {ticket.generatedBy}
        </p>
        <p>
          <span className="font-semibold">Assigned to:</span>{" "}
          <span className={ticket.assignedTo ? "text-blue-600" : "text-gray-400"}>
            {ticket.assignedTo || "Unassigned"}
          </span>
        </p>
        <p>
          <span className="font-semibold">Priority:</span>{" "}
          <span className={`font-semibold ${
            ticket.priority === "High" || ticket.priority === "Critical" ? "text-red-600" :
            ticket.priority === "Medium" ? "text-orange-600" :
            "text-blue-600"
          }`}>
            {ticket.priority}
          </span>
        </p>
        <p>
          <span className="font-semibold">Status:</span>{" "}
          <span 
            className="font-semibold"
            style={{ color: ticket.statusColor }}
          >
            {ticket.status}
          </span>
        </p>
      </div>
      
      <div className="mt-4 pt-4 border-t-2 border-gray-200">
        <p className={`font-semibold ${timeLeft.color}`}>
          {timeLeft.text}
        </p>
      </div>
    </div>
  );
};

export default DepartmentTicketCard;