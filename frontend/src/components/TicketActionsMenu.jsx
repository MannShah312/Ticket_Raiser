
import { useState, useRef, useEffect } from "react";
import { MoreVertical, UserPlus, X } from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { API } from "../utils/URL";

const TicketActionsMenu = ({ ticket, isHOD, onAssignSuccess, departmentMembers }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Don't render anything if not HOD
  if (!isHOD) return null;

  const handleAssignTicket = async () => {
    if (!selectedMember) {
      setMessage("⚠️ Please select a team member");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const token = Cookies.get("token");
      
      const response = await axios.put(
        `${API.TICKETS}/assign/${ticket.id}`,
        { assignedTo: selectedMember },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Assignment response:", response.data);
      
      setMessage("✅ Ticket assigned successfully!");
      
      // Close modal and refresh after 1 second
      setTimeout(() => {
        setShowAssignModal(false);
        setIsOpen(false);
        setSelectedMember("");
        setMessage("");
        if (onAssignSuccess) onAssignSuccess();
      }, 1000);
    } catch (error) {
      console.error("Assignment error:", error);
      setMessage(error.response?.data?.message || "❌ Failed to assign ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Three dots button - Only visible to HOD */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-white shadow-md border border-gray-300"
        title="Assign Ticket (HOD Only)"
      >
        <MoreVertical size={20} className="text-gray-700" />
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 top-12 bg-white border-2 border-black rounded-lg shadow-xl z-20 min-w-[220px]">
          <button
            onClick={() => {
              setShowAssignModal(true);
              setIsOpen(false);
            }}
            className="w-full px-4 py-3 text-left hover:bg-blue-50 flex items-center gap-3 font-semibold text-gray-700 rounded-lg transition-colors"
          >
            <UserPlus size={18} className="text-blue-700" />
            {ticket.assignedTo ? "Reassign Ticket" : "Assign Ticket"}
          </button>
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAssignModal(false);
              setSelectedMember("");
              setMessage("");
            }
          }}
        >
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 border-4 border-black shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {ticket.assignedTo ? "Reassign Ticket" : "Assign Ticket"}
              </h3>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedMember("");
                  setMessage("");
                }}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                disabled={loading}
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            {/* Member Selection */}
            <div className="mb-4">
              <label className="block font-semibold mb-2 text-gray-800">
                Select Team Member: <span className="text-red-600">*</span>
              </label>
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full px-4 py-3 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800"
                disabled={loading}
              >
                <option value="">-- Choose a team member --</option>
                {departmentMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Message Display */}
            {message && (
              <div
                className={`mb-4 p-3 rounded-lg border-2 font-medium ${
                  message.includes("✅") || message.includes("success")
                    ? "bg-green-100 text-green-800 border-green-300"
                    : "bg-red-100 text-red-800 border-red-300"
                }`}
              >
                {message}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAssignTicket}
                disabled={loading || !selectedMember}
                className="flex-1 bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
              >
                {loading ? "Assigning..." : ticket.assignedTo ? "Reassign" : "Assign"}
              </button>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedMember("");
                  setMessage("");
                }}
                disabled={loading}
                className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default TicketActionsMenu;