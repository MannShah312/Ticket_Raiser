// import { useState, useEffect } from "react";
// import axios from "axios";
// import Cookies from "js-cookie";
// import Navbar from "../components/LoggedInNavbar";
// import Sidebar from "../components/Sidebar";
// import EmployeeDetails from "../components/EmployDetails";
// import TicketCard from "../components/TicketCard";
// import { API } from "../utils/URL";

// const Home = () => {
//   const [activeTab, setActiveTab] = useState("raised");
//   const [user, setUser] = useState(null);
//   const [stats, setStats] = useState(null);
//   const [raisedTickets, setRaisedTickets] = useState([]);
//   const [assignedTickets, setAssignedTickets] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [assignedLoading, setAssignedLoading] = useState(false);

//   useEffect(() => {
//     fetchTicketsAndUserData();
//   }, []);

//   useEffect(() => {
//     if (activeTab === "assigned" && assignedTickets.length === 0) {
//       fetchAssignedTickets();
//     }
//   }, [activeTab]);

//   const fetchTicketsAndUserData = async () => {
//     try {
//       setLoading(true);
//       const token = Cookies.get("token");
      
//       const response = await axios.get(`${API.TICKETS}/my`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       console.log("Response data:", response.data);

//       // Set user data from the response
//       setUser(response.data.user);
      
//       // Set stats data
//       setStats(response.data.stats);

//       // Transform tickets to match component structure
//       const transformedTickets = response.data.tickets.map(ticket => ({
//         id: ticket._id,
//         title: ticket.title,
//         description: ticket.description,
//         generatedBy: response.data.user.name,
//         department: ticket.department.name,
//         priority: ticket.priority,
//         status: ticket.status.title,
//         statusColor: ticket.status.color,
//         isEscalated: ticket.isEscalated,
//         escalationLevel: ticket.escalationLevel,
//         slaHours: ticket.slaHours,
//         createdAt: new Date(ticket.createdAt),
//         updatedAt: new Date(ticket.updatedAt),
//       }));

//       setRaisedTickets(transformedTickets);
//       setError(null);
//     } catch (err) {
//       console.error("Error fetching data:", err);
//       setError(err.response?.data?.message || "Failed to fetch data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAssignedTickets = async () => {
//     try {
//       setAssignedLoading(true);
//       const token = Cookies.get("token");
      
//       const response = await axios.get(`${API.TICKETS}/assigned`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       console.log("Assigned tickets data:", response.data);

//       // Transform assigned tickets to match component structure
//       const transformedAssignedTickets = response.data.tickets.map(ticket => ({
//         id: ticket._id,
//         title: ticket.title,
//         description: ticket.description,
//         generatedBy: ticket.createdBy?.name || "Unknown", // Get creator's name
//         department: ticket.department?.name || "Unknown Department",
//         priority: ticket.priority,
//         status: ticket.status?.title || "Unknown",
//         statusColor: ticket.status?.color || "#gray",
//         isEscalated: ticket.isEscalated,
//         escalationLevel: ticket.escalationLevel,
//         slaHours: ticket.slaHours,
//         createdAt: new Date(ticket.createdAt),
//         updatedAt: new Date(ticket.updatedAt),
//       }));

//       setAssignedTickets(transformedAssignedTickets);
//     } catch (err) {
//       console.error("Error fetching assigned tickets:", err);
//       // Don't set main error, just log it
//       if (err.response?.status !== 404) {
//         console.error("Assigned tickets error:", err.response?.data?.message);
//       }
//     } finally {
//       setAssignedLoading(false);
//     }
//   };

//   const currentTickets = activeTab === "raised" ? raisedTickets : assignedTickets;
//   const isCurrentlyLoading = activeTab === "raised" ? loading : assignedLoading;

//   return (
//     <div className="h-screen flex flex-col bg-gray-100">
//       {/* Navbar */}
//       <Navbar userName={user?.name || "User"} />

//       {/* Main content with sidebar */}
//       <div className="flex flex-1 overflow-hidden">
//         <Sidebar />

//         {/* Main content area */}
//         <div className="flex-1 overflow-y-auto p-8">
//           {/* Hero Section */}
//           <div className="bg-blue-700 text-white text-center py-12 rounded-lg mb-8">
//             <h2 className="text-3xl font-bold">What would you</h2>
//             <h2 className="text-3xl font-bold">like to do?</h2>
//           </div>

//           {/* Loading State */}
//           {loading && (
//             <div className="text-center py-12">
//               <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
//               <p className="mt-4 text-gray-600">Loading your data...</p>
//             </div>
//           )}

//           {/* Error State */}
//           {error && !loading && (
//             <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
//               <p className="font-semibold">Error:</p>
//               <p>{error}</p>
//               <button
//                 onClick={fetchTicketsAndUserData}
//                 className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
//               >
//                 Retry
//               </button>
//             </div>
//           )}

//           {!loading && !error && (
//             <>
//               {/* Employee Details */}
//               {user && <EmployeeDetails user={user} stats={stats} />}

//               {/* Tabs */}
//               <div className="flex gap-4 mb-6">
//                 <button
//                   onClick={() => setActiveTab("raised")}
//                   className={`flex-1 py-3 px-6 rounded font-semibold transition-colors border-2 border-black ${
//                     activeTab === "raised"
//                       ? "bg-blue-700 text-white"
//                       : "bg-white text-gray-700 hover:bg-gray-100"
//                   }`}
//                 >
//                   Raised Tickets ({stats?.totalTickets || 0})
//                 </button>
//                 <button
//                   onClick={() => setActiveTab("assigned")}
//                   className={`flex-1 py-3 px-6 rounded font-semibold transition-colors border-2 border-black ${
//                     activeTab === "assigned"
//                       ? "bg-blue-700 text-white"
//                       : "bg-white text-gray-700 hover:bg-gray-100"
//                   }`}
//                 >
//                   Assigned Tickets ({assignedTickets.length})
//                 </button>
//               </div>

//               {/* Loading State for Assigned Tickets */}
//               {isCurrentlyLoading && activeTab === "assigned" && (
//                 <div className="text-center py-12">
//                   <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
//                   <p className="mt-4 text-gray-600">Loading assigned tickets...</p>
//                 </div>
//               )}

//               {/* Tickets Grid */}
//               {!isCurrentlyLoading && (
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {currentTickets.map((ticket) => (
//                     <TicketCard key={ticket.id} ticket={ticket} />
//                   ))}
//                 </div>
//               )}

//               {/* Empty state */}
//               {!isCurrentlyLoading && currentTickets.length === 0 && (
//                 <div className="text-center py-12 text-gray-500">
//                   <p className="text-xl">
//                     {activeTab === "assigned" 
//                       ? "No Tickets Assigned Yet!" 
//                       : "No raised tickets found"}
//                   </p>
//                   <p className="text-sm mt-2">
//                     {activeTab === "raised" && "Create your first ticket to get started!"}
//                     {activeTab === "assigned" && "No tickets have been assigned to you yet."}
//                   </p>
//                 </div>
//               )}
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Home;


import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Navbar from "../components/LoggedInNavbar";
import Sidebar from "../components/Sidebar";
import EmployeeDetails from "../components/EmployDetails";
import TicketCard from "../components/TicketCards";
import { API } from "../utils/URL";

const Home = () => {
  const [activeTab, setActiveTab] = useState("raised");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [raisedTickets, setRaisedTickets] = useState([]);
  const [assignedTickets, setAssignedTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assignedLoading, setAssignedLoading] = useState(false);
  const [closingTicketId, setClosingTicketId] = useState(null); // ✅ NEW: Track which ticket is being closed

  useEffect(() => {
    fetchTicketsAndUserData();
  }, []);

  useEffect(() => {
    if (activeTab === "assigned" && assignedTickets.length === 0) {
      fetchAssignedTickets();
    }
  }, [activeTab]);

  const fetchTicketsAndUserData = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("token");
      
      const response = await axios.get(`${API.TICKETS}/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Response data:", response.data);

      // Set user data from the response
      setUser(response.data.user);
      
      // Set stats data
      setStats(response.data.stats);

      // Transform tickets to match component structure
      const transformedTickets = response.data.tickets.map(ticket => ({
        id: ticket._id,
        title: ticket.title,
        description: ticket.description,
        generatedBy: response.data.user.name,
        department: ticket.department.name,
        priority: ticket.priority,
        status: ticket.status.title,
        statusColor: ticket.status.color,
        isEscalated: ticket.isEscalated,
        escalationLevel: ticket.escalationLevel,
        slaHours: ticket.slaHours,
        createdAt: new Date(ticket.createdAt),
        updatedAt: new Date(ticket.updatedAt),
      }));

      setRaisedTickets(transformedTickets);
      setError(null);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.response?.data?.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedTickets = async () => {
    try {
      setAssignedLoading(true);
      const token = Cookies.get("token");
      
      const response = await axios.get(`${API.TICKETS}/assigned`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Assigned tickets data:", response.data);

      // Transform assigned tickets to match component structure
      const transformedAssignedTickets = response.data.tickets.map(ticket => ({
        id: ticket._id,
        title: ticket.title,
        description: ticket.description,
        generatedBy: ticket.createdBy?.name || "Unknown",
        department: ticket.department?.name || "Unknown Department",
        priority: ticket.priority,
        status: ticket.status?.title || "Unknown",
        statusColor: ticket.status?.color || "#gray",
        isEscalated: ticket.isEscalated,
        escalationLevel: ticket.escalationLevel,
        slaHours: ticket.slaHours,
        createdAt: new Date(ticket.createdAt),
        updatedAt: new Date(ticket.updatedAt),
      }));

      setAssignedTickets(transformedAssignedTickets);
    } catch (err) {
      console.error("Error fetching assigned tickets:", err);
      if (err.response?.status !== 404) {
        console.error("Assigned tickets error:", err.response?.data?.message);
      }
    } finally {
      setAssignedLoading(false);
    }
  };

  // ✅ NEW: Handle closing ticket
  const handleCloseTicket = async (ticketId) => {
    try {
      setClosingTicketId(ticketId);
      const token = Cookies.get("token");

      const response = await axios.put(
        `${API.TICKETS}/close/${ticketId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Ticket closed:", response.data);

      // Update the ticket in the assigned tickets list
      setAssignedTickets(prevTickets =>
        prevTickets.map(ticket =>
          ticket.id === ticketId
            ? { 
                ...ticket, 
                status: "Closed", 
                statusColor: "#6b7280" // gray color for closed
              }
            : ticket
        )
      );

      // Show success message (you can use a toast library here)
      alert("Ticket closed successfully! ✅");
    } catch (err) {
      console.error("Error closing ticket:", err);
      alert(err.response?.data?.message || "Failed to close ticket");
    } finally {
      setClosingTicketId(null);
    }
  };

  const currentTickets = activeTab === "raised" ? raisedTickets : assignedTickets;
  const isCurrentlyLoading = activeTab === "raised" ? loading : assignedLoading;

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Navbar */}
      <Navbar userName={user?.name || "User"} />

      {/* Main content with sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Main content area */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* Hero Section */}
          <div className="bg-blue-700 text-white text-center py-12 rounded-lg mb-8">
            <h2 className="text-3xl font-bold">What would you</h2>
            <h2 className="text-3xl font-bold">like to do?</h2>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Loading your data...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
              <p className="font-semibold">Error:</p>
              <p>{error}</p>
              <button
                onClick={fetchTicketsAndUserData}
                className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Employee Details */}
              {user && <EmployeeDetails user={user} stats={stats} />}

              {/* Tabs */}
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setActiveTab("raised")}
                  className={`flex-1 py-3 px-6 rounded font-semibold transition-colors border-2 border-black ${
                    activeTab === "raised"
                      ? "bg-blue-700 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  Raised Tickets ({stats?.totalTickets || 0})
                </button>
                <button
                  onClick={() => setActiveTab("assigned")}
                  className={`flex-1 py-3 px-6 rounded font-semibold transition-colors border-2 border-black ${
                    activeTab === "assigned"
                      ? "bg-blue-700 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  Assigned Tickets ({assignedTickets.length})
                </button>
              </div>

              {/* Loading State for Assigned Tickets */}
              {isCurrentlyLoading && activeTab === "assigned" && (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600">Loading assigned tickets...</p>
                </div>
              )}

              {/* Tickets Grid */}
              {!isCurrentlyLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentTickets.map((ticket) => (
                    <TicketCard 
                      key={ticket.id} 
                      ticket={ticket}
                      // ✅ NEW: Pass close handler only for assigned tickets
                      showCloseButton={activeTab === "assigned" && ticket.status !== "Closed"}
                      onClose={handleCloseTicket}
                      isClosing={closingTicketId === ticket.id}
                    />
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!isCurrentlyLoading && currentTickets.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-xl">
                    {activeTab === "assigned" 
                      ? "No Tickets Assigned Yet!" 
                      : "No raised tickets found"}
                  </p>
                  <p className="text-sm mt-2">
                    {activeTab === "raised" && "Create your first ticket to get started!"}
                    {activeTab === "assigned" && "No tickets have been assigned to you yet."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;