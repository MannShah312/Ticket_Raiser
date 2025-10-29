// // src/pages/DepartmentTickets.jsx
// import { useState, useEffect } from "react";
// import axios from "axios";
// import Cookies from "js-cookie";
// import Navbar from "../components/LoggedInNavbar";
// import Sidebar from "../components/Sidebar";
// import DepartmentTicketCard from "../components/DepartmentTicket";
// import { API } from "../utils/URL";

// const DepartmentTickets = () => {
//   const [user, setUser] = useState(null);
//   const [tickets, setTickets] = useState([]);
//   const [departmentMembers, setDepartmentMembers] = useState([]);
//   const [summary, setSummary] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [filter, setFilter] = useState("all"); // all, assigned, unassigned

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const token = Cookies.get("token");

//       // Fetch department tickets (this also returns user info)
//       const ticketsResponse = await axios.get(`${API.TICKETS}/department`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       console.log("Department tickets response:", ticketsResponse.data);

//       // Set user data from response
//       setUser(ticketsResponse.data.user);
      
//       // Set summary
//       setSummary(ticketsResponse.data.summary);

//       // Transform tickets
//       const transformedTickets = ticketsResponse.data.tickets.map(ticket => ({
//         id: ticket._id,
//         title: ticket.title,
//         description: ticket.description,
//         generatedBy: ticket.createdBy?.name || "Unknown",
//         assignedTo: ticket.assignedTo?.name || null,
//         assignedToId: ticket.assignedTo?._id || null,
//         department: ticket.department?.name || ticketsResponse.data.department,
//         priority: ticket.priority,
//         status: ticket.status?.title || "Unknown",
//         statusColor: ticket.status?.color || "#gray",
//         isEscalated: ticket.isEscalated,
//         escalationLevel: ticket.escalationLevel,
//         slaHours: ticket.slaHours,
//         createdAt: new Date(ticket.createdAt),
//         updatedAt: new Date(ticket.updatedAt),
//       }));

//       setTickets(transformedTickets);

//       // Fetch department members (for HOD assignment dropdown)
//       if (ticketsResponse.data.userRole?.toLowerCase() === "hod") {
//         const membersResponse = await axios.get(
//           `${API.DEPARTMENTS}/${ticketsResponse.data.department}/members`,
//           {
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );

//         const transformedMembers = membersResponse.data.members
//           .filter(member => member.role.toLowerCase() !== "hod") // Exclude HOD from assignment list
//           .map(member => ({
//             id: member._id,
//             name: member.name,
//             email: member.email,
//             role: member.role,
//           }));

//         setDepartmentMembers(transformedMembers);
//       }

//       setError(null);
//     } catch (err) {
//       console.error("Error fetching data:", err);
//       setError(err.response?.data?.message || "Failed to fetch department tickets");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Filter tickets based on selection
//   const filteredTickets = tickets.filter(ticket => {
//     if (filter === "assigned") return ticket.assignedTo !== null;
//     if (filter === "unassigned") return ticket.assignedTo === null;
//     return true; // all
//   });

//   // Check if user is HOD
//   const isHOD = user?.role?.toLowerCase() === "hod";

//   if (!loading && user && user.department !== tickets[0]?.department) {
//   return (
//     <div className="h-screen flex flex-col bg-gray-100">
//       <Navbar userName={user?.name || "User"} />
//       <div className="flex flex-1 items-center justify-center">
//         <h2 className="text-2xl font-bold text-red-600">
//           🚫 Access Denied — You can only view tickets for your own department ({user.department})
//         </h2>
//       </div>
//     </div>
//   );
// }

//   return (
//     <div className="h-screen flex flex-col bg-gray-100">
//       <Navbar userName={user?.name || "User"} />

//       <div className="flex flex-1 overflow-hidden">
//         <Sidebar />

//         <div className="flex-1 overflow-y-auto p-8">
//           <div className="max-w-7xl mx-auto">
//             {/* Header */}
//             <div className="flex justify-between items-center mb-8">
//               <div>
//                 <h1 className="text-3xl font-bold text-gray-800">
//                   {user?.department} Department Tickets
//                 </h1>
//                 <p className="text-gray-600 mt-1">
//                   {isHOD 
//                     ? "🔑 As HOD, you can assign tickets to team members" 
//                     : "View all department tickets"}
//                 </p>
//               </div>
//               <button
//                 onClick={fetchData}
//                 className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition-colors font-semibold"
//               >
//                 Refresh
//               </button>
//             </div>

//             {/* Loading State */}
//             {loading && (
//               <div className="text-center py-12">
//                 <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
//                 <p className="mt-4 text-gray-600">Loading department tickets...</p>
//               </div>
//             )}

//             {/* Error State */}
//             {error && !loading && (
//               <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
//                 <p className="font-semibold">Error:</p>
//                 <p>{error}</p>
//                 <button
//                   onClick={fetchData}
//                   className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
//                 >
//                   Retry
//                 </button>
//               </div>
//             )}

//             {!loading && !error && (
//               <>
//                 {/* Stats Cards */}
//                 {summary && (
//                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
//                     <div className="bg-white border-2 border-black rounded-lg p-4">
//                       <p className="text-sm text-gray-600">Total Tickets</p>
//                       <p className="text-3xl font-bold text-blue-700">{summary.totalTickets}</p>
//                     </div>
//                     <div className="bg-white border-2 border-black rounded-lg p-4">
//                       <p className="text-sm text-gray-600">Open Tickets</p>
//                       <p className="text-3xl font-bold text-green-700">{summary.openTickets}</p>
//                     </div>
//                     <div className="bg-white border-2 border-black rounded-lg p-4">
//                       <p className="text-sm text-gray-600">Closed Tickets</p>
//                       <p className="text-3xl font-bold text-gray-700">{summary.closedTickets}</p>
//                     </div>
//                     <div className="bg-white border-2 border-black rounded-lg p-4">
//                       <p className="text-sm text-gray-600">Escalated</p>
//                       <p className="text-3xl font-bold text-red-700">{summary.escalatedTickets}</p>
//                     </div>
//                   </div>
//                 )}

//                 {/* Filter Buttons */}
//                 <div className="flex gap-3 mb-6">
//                   <button
//                     onClick={() => setFilter("all")}
//                     className={`px-4 py-2 rounded font-semibold transition-colors ${
//                       filter === "all"
//                         ? "bg-blue-700 text-white"
//                         : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
//                     }`}
//                   >
//                     All Tickets ({tickets.length})
//                   </button>
//                   <button
//                     onClick={() => setFilter("assigned")}
//                     className={`px-4 py-2 rounded font-semibold transition-colors ${
//                       filter === "assigned"
//                         ? "bg-blue-700 text-white"
//                         : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
//                     }`}
//                   >
//                     Assigned ({tickets.filter(t => t.assignedTo).length})
//                   </button>
//                   <button
//                     onClick={() => setFilter("unassigned")}
//                     className={`px-4 py-2 rounded font-semibold transition-colors ${
//                       filter === "unassigned"
//                         ? "bg-blue-700 text-white"
//                         : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
//                     }`}
//                   >
//                     Unassigned ({tickets.filter(t => !t.assignedTo).length})
//                   </button>
//                 </div>

//                 {/* Tickets Grid */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {filteredTickets.map((ticket) => (
//                     <DepartmentTicketCard
//                       key={ticket.id}
//                       ticket={ticket}
//                       isHOD={isHOD}
//                       onAssignSuccess={fetchData}
//                       departmentMembers={departmentMembers}
//                     />
//                   ))}
//                 </div>

//                 {/* Empty State */}
//                 {filteredTickets.length === 0 && (
//                   <div className="text-center py-12 text-gray-500">
//                     <p className="text-xl">
//                       No {filter !== "all" ? filter : ""} tickets found
//                     </p>
//                     <p className="text-sm mt-2">
//                       {filter === "unassigned" && isHOD && "Great! All tickets have been assigned."}
//                       {filter === "all" && "No tickets in this department yet."}
//                     </p>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default DepartmentTickets;

// src/pages/DepartmentTickets.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Navbar from "../components/LoggedInNavbar";
import Sidebar from "../components/Sidebar";
import DepartmentTicketCard from "../components/DepartmentTicket";
import { API } from "../utils/URL";

const DepartmentTickets = () => {
  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [departmentMembers, setDepartmentMembers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("token");

      const ticketsResponse = await axios.get(`${API.TICKETS}/department`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Department tickets response:", ticketsResponse.data);
      console.log("User role:", ticketsResponse.data.user?.role);
      console.log("User role from userRole:", ticketsResponse.data.userRole);

      // Set user data - use the user object from response
      const userData = {
        ...ticketsResponse.data.user,
        role: ticketsResponse.data.user?.role || ticketsResponse.data.userRole
      };
      setUser(userData);
      
      setSummary(ticketsResponse.data.summary);

      const transformedTickets = ticketsResponse.data.tickets.map(ticket => ({
        id: ticket._id,
        title: ticket.title,
        description: ticket.description,
        generatedBy: ticket.createdBy?.name || "Unknown",
        assignedTo: ticket.assignedTo?.name || null,
        assignedToId: ticket.assignedTo?._id || null,
        department: ticket.department?.name || ticketsResponse.data.department,
        priority: ticket.priority,
        status: ticket.status?.title || "Unknown",
        statusColor: ticket.status?.color || "#gray",
        isEscalated: ticket.isEscalated,
        escalationLevel: ticket.escalationLevel,
        slaHours: ticket.slaHours,
        createdAt: new Date(ticket.createdAt),
        updatedAt: new Date(ticket.updatedAt),
      }));

      setTickets(transformedTickets);

      // Check if user is HOD - multiple ways to check
      const userRole = (ticketsResponse.data.user?.role || ticketsResponse.data.userRole || "").toLowerCase();
      console.log("Normalized user role:", userRole);
      
      if (userRole === "hod") {
        console.log("User is HOD - fetching department members");
        const membersResponse = await axios.get(
          `${API.DEPARTMENTS}/${ticketsResponse.data.department}/members`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("Department members:", membersResponse.data.members);

        const transformedMembers = membersResponse.data.members
          .filter(member => member.role.toLowerCase() !== "hod")
          .map(member => ({
            id: member._id,
            name: member.name,
            email: member.email,
            role: member.role,
          }));

        console.log("Transformed members for assignment:", transformedMembers);
        setDepartmentMembers(transformedMembers);
      } else {
        console.log("User is NOT HOD - role is:", userRole);
      }

      setError(null);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.response?.data?.message || "Failed to fetch department tickets");
    } finally {
      setLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    if (filter === "assigned") return ticket.assignedTo !== null;
    if (filter === "unassigned") return ticket.assignedTo === null;
    return true;
  });

  // Better HOD check - normalize the role
  const isHOD = (user?.role || "").toLowerCase() === "hod";
  
  console.log("Is HOD check:", {
    userRole: user?.role,
    normalized: (user?.role || "").toLowerCase(),
    isHOD: isHOD
  });

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Pass userName to Navbar for initials */}
      <Navbar userName={user?.name || "User"} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  {user?.department || "Department"} Tickets
                </h1>
                
              </div>
            </div>

            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading department tickets...</p>
              </div>
            )}

            {error && !loading && (
              <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
                <p className="font-semibold">Error:</p>
                <p>{error}</p>
                <button
                  onClick={fetchData}
                  className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && (
              <>
                {summary && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white border-2 border-black rounded-lg p-4">
                      <p className="text-sm text-gray-600">Total Tickets</p>
                      <p className="text-3xl font-bold text-blue-700">{summary.totalTickets}</p>
                    </div>
                    <div className="bg-white border-2 border-black rounded-lg p-4">
                      <p className="text-sm text-gray-600">Open Tickets</p>
                      <p className="text-3xl font-bold text-green-700">{summary.openTickets}</p>
                    </div>
                    <div className="bg-white border-2 border-black rounded-lg p-4">
                      <p className="text-sm text-gray-600">Closed Tickets</p>
                      <p className="text-3xl font-bold text-gray-700">{summary.closedTickets}</p>
                    </div>
                    <div className="bg-white border-2 border-black rounded-lg p-4">
                      <p className="text-sm text-gray-600">Escalated</p>
                      <p className="text-3xl font-bold text-red-700">{summary.escalatedTickets}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mb-6">
                  <button
                    onClick={() => setFilter("all")}
                    className={`px-4 py-2 rounded font-semibold transition-colors ${
                      filter === "all"
                        ? "bg-blue-700 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
                    }`}
                  >
                    All Tickets ({tickets.length})
                  </button>
                  <button
                    onClick={() => setFilter("assigned")}
                    className={`px-4 py-2 rounded font-semibold transition-colors ${
                      filter === "assigned"
                        ? "bg-blue-700 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
                    }`}
                  >
                    Assigned ({tickets.filter(t => t.assignedTo).length})
                  </button>
                  <button
                    onClick={() => setFilter("unassigned")}
                    className={`px-4 py-2 rounded font-semibold transition-colors ${
                      filter === "unassigned"
                        ? "bg-blue-700 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-black"
                    }`}
                  >
                    Unassigned ({tickets.filter(t => !t.assignedTo).length})
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTickets.map((ticket) => (
                    <DepartmentTicketCard
                      key={ticket.id}
                      ticket={ticket}
                      isHOD={isHOD}
                      onAssignSuccess={fetchData}
                      departmentMembers={departmentMembers}
                    />
                  ))}
                </div>

                {filteredTickets.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-xl">
                      No {filter !== "all" ? filter : ""} tickets found
                    </p>
                    <p className="text-sm mt-2">
                      {filter === "unassigned" && isHOD && "Great! All tickets have been assigned."}
                      {filter === "all" && "No tickets in this department yet."}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DepartmentTickets;