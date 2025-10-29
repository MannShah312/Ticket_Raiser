const TicketCards = ({ ticket, showCloseButton, onClose, isClosing }) => {
  return (
    <div className="bg-white shadow-md rounded-lg p-6 border border-gray-200 flex flex-col justify-between">
      <div>
        <h3 className="text-xl font-semibold mb-2">{ticket.title}</h3>
        <p className="text-gray-600 text-sm mb-3">{ticket.description}</p>
        <div className="text-sm text-gray-500 mb-2">
          <strong>Department:</strong> {ticket.department}
        </div>
        <div className="text-sm text-gray-500 mb-2">
          <strong>Priority:</strong> {ticket.priority}
        </div>
        <div className="text-sm">
          <span
            className="inline-block px-4 py-2 rounded-full text-white text-md"
            style={{ backgroundColor: ticket.statusColor }}
          >
            {ticket.status}
          </span>
        </div>
      </div>

      {/* ✅ Close Ticket Button (only for assigned tab) */}
      <button
          onClick={() => onPreview(ticket)}
          className="w-full bg-blue-600 text-white mt-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Preview Ticket
        </button>
      {showCloseButton && (
        <button
          onClick={() => onClose(ticket.id)}
          disabled={isClosing}
          className={`mt-4 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors ${
            isClosing ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isClosing ? "Closing..." : "Close Ticket"}
        </button>
      )}
    </div>
  );
};

export default TicketCards;
