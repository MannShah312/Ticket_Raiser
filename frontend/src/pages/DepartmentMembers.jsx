// // src/pages/Department.jsx
// import { useState, useEffect } from "react";
// import Navbar from "../components/Navbar";
// import Sidebar from "../components/Sidebar";
// import EmployeeCard from "../components/EmployeeCard";

// const DepartmentMembers = () => {
//   // Mock data - will be replaced with API call
//   const [employees, setEmployees] = useState([
//     {
//       id: 1,
//       name: "Robert Johnson",
//       email: "robert.j@company.com",
//       role: "HOD",
//       assignedTickets: 12,
//       raisedTickets: 5,
//     },
//     {
//       id: 2,
//       name: "Sarah Williams",
//       email: "sarah.w@company.com",
//       role: "Manager",
//       assignedTickets: 18,
//       raisedTickets: 8,
//     },
//     {
//       id: 3,
//       name: "Michael Brown",
//       email: "michael.b@company.com",
//       role: "Manager",
//       assignedTickets: 15,
//       raisedTickets: 6,
//     },
//     {
//       id: 4,
//       name: "Emily Davis",
//       email: "emily.d@company.com",
//       role: "Senior Associate",
//       assignedTickets: 10,
//       raisedTickets: 12,
//     },
//     {
//       id: 5,
//       name: "David Miller",
//       email: "david.m@company.com",
//       role: "Senior Associate",
//       assignedTickets: 9,
//       raisedTickets: 10,
//     },
//     {
//       id: 6,
//       name: "Jessica Wilson",
//       email: "jessica.w@company.com",
//       role: "Junior Associate",
//       assignedTickets: 5,
//       raisedTickets: 15,
//     },
//     {
//       id: 7,
//       name: "James Taylor",
//       email: "james.t@company.com",
//       role: "Junior Associate",
//       assignedTickets: 4,
//       raisedTickets: 18,
//     },
//     {
//       id: 8,
//       name: "Olivia Anderson",
//       email: "olivia.a@company.com",
//       role: "Junior Associate",
//       assignedTickets: 6,
//       raisedTickets: 14,
//     },
//   ]);

//   // Role hierarchy for sorting
//   const roleHierarchy = {
//     "HOD": 1,
//     "Manager": 2,
//     "Senior Associate": 3,
//     "Junior Associate": 4,
//   };

//   // Group employees by role
//   const groupedEmployees = employees.reduce((acc, employee) => {
//     const role = employee.role;
//     if (!acc[role]) {
//       acc[role] = [];
//     }
//     acc[role].push(employee);
//     return acc;
//   }, {});

//   // Sort roles by hierarchy
//   const sortedRoles = Object.keys(groupedEmployees).sort(
//     (a, b) => roleHierarchy[a] - roleHierarchy[b]
//   );

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col">
//       <Navbar />
      
//       <div className="flex flex-1">
//         <Sidebar />
        
//         <div className="flex-1 p-8 overflow-y-auto">
//           <div className="max-w-7xl mx-auto">
//             <h1 className="text-3xl font-bold text-gray-800 mb-8">
//               Department Members
//             </h1>

//             {/* Display employees grouped by role */}
//             {sortedRoles.map((role) => (
//               <div key={role} className="mb-10">
//                 {/* Role Header */}
//                 <div className="bg-blue-700 text-white px-6 py-3 rounded-lg mb-4">
//                   <h2 className="text-2xl font-bold">{role}</h2>
//                   <p className="text-sm opacity-90">
//                     {groupedEmployees[role].length} member(s)
//                   </p>
//                 </div>

//                 {/* Employee Cards Grid */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {groupedEmployees[role].map((employee) => (
//                     <EmployeeCard key={employee.id} employee={employee} />
//                   ))}
//                 </div>
//               </div>
//             ))}

//             {/* Empty State */}
//             {employees.length === 0 && (
//               <div className="text-center py-12 text-gray-500">
//                 <p className="text-xl">No employees found in this department</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default DepartmentMembers;

// src/pages/Department.jsx
// import { useState, useEffect } from "react";
// import axios from "axios";
// import Cookies from "js-cookie";
// import Navbar from "../components/LoggedInNavbar";
// import Sidebar from "../components/Sidebar";
// import EmployeeCard from "../components/EmployeeCard";
// import { API } from "../utils/URL";

// const Department = () => {
//   const [employees, setEmployees] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [departmentName, setDepartmentName] = useState("Frontend"); // You can make this dynamic

//   // Role hierarchy for sorting
//   const roleHierarchy = {
//     "HOD": 1,
//     "manager": 2,
//     "senior associate": 3,
//     "junior associate": 4,
//   };

//   useEffect(() => {
//     fetchDepartmentMembers();
//   }, [departmentName]);

//   const fetchDepartmentMembers = async () => {
//     try {
//       setLoading(true);
//       const token = Cookies.get("token");
      
//       const response = await axios.get(
//         `${API.DEPARTMENTS}/${departmentName}/members`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       console.log("Department data:", response.data);
      
//       // Transform the data to match our component structure
//       const transformedMembers = response.data.members.map(member => ({
//         id: member._id,
//         name: member.name,
//         email: member.email,
//         role: member.role,
//         assignedTickets: member.assignedTickets || 0,
//         raisedTickets: member.raisedTickets || 0,
//       }));

//       setEmployees(transformedMembers);
//       setError(null);
//     } catch (err) {
//       console.error("Error fetching department members:", err);
//       setError(err.response?.data?.message || "Failed to fetch department members");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Group employees by role
//   const groupedEmployees = employees.reduce((acc, employee) => {
//     const role = employee.role;
//     if (!acc[role]) {
//       acc[role] = [];
//     }
//     acc[role].push(employee);
//     return acc;
//   }, {});

//   // Sort roles by hierarchy
//   const sortedRoles = Object.keys(groupedEmployees).sort(
//     (a, b) => roleHierarchy[a] - roleHierarchy[b]
//   );

//   // Capitalize role names for display
//   const capitalizeRole = (role) => {
//     if (role === "HOD") return "HOD";
//     return role
//       .split(" ")
//       .map(word => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(" ");
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col">
//       <Navbar />
      
//       <div className="flex flex-1">
//         <Sidebar />
        
//         <div className="flex-1 p-8 overflow-y-auto">
//           <div className="max-w-7xl mx-auto">
//             <div className="flex justify-between items-center mb-8">
//               <h1 className="text-3xl font-bold text-gray-800">
//                 {capitalizeRole(departmentName)} Department Members
//               </h1>
//               <button
//                 onClick={fetchDepartmentMembers}
//                 className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition-colors"
//               >
//                 Refresh
//               </button>
//             </div>

//             {/* Loading State */}
//             {loading && (
//               <div className="text-center py-12">
//                 <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
//                 <p className="mt-4 text-gray-600">Loading department members...</p>
//               </div>
//             )}

//             {/* Error State */}
//             {error && !loading && (
//               <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
//                 <p className="font-semibold">Error:</p>
//                 <p>{error}</p>
//               </div>
//             )}

//             {/* Display employees grouped by role */}
//             {!loading && !error && sortedRoles.map((role) => (
//               <div key={role} className="mb-10">
//                 {/* Role Header */}
//                 <div className="bg-blue-700 text-white px-6 py-3 rounded-lg mb-4">
//                   <h2 className="text-2xl font-bold">{capitalizeRole(role)}</h2>
//                   <p className="text-sm opacity-90">
//                     {groupedEmployees[role].length} member(s)
//                   </p>
//                 </div>

//                 {/* Employee Cards Grid */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                   {groupedEmployees[role].map((employee) => (
//                     <EmployeeCard key={employee.id} employee={employee} />
//                   ))}
//                 </div>
//               </div>
//             ))}

//             {/* Empty State */}
//             {!loading && !error && employees.length === 0 && (
//               <div className="text-center py-12 text-gray-500">
//                 <p className="text-xl">No employees found in this department</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Department;


import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Navbar from "../components/LoggedInNavbar";
import Sidebar from "../components/Sidebar";
import EmployeeCard from "../components/EmployeeCard";
import { API } from "../utils/URL";

const Department = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [departmentName, setDepartmentName] = useState("");
  const [user, setUser] = useState(null);

  // Role hierarchy for sorting
  const roleHierarchy = {
    "HOD": 1,
    "manager": 2,
    "senior associate": 3,
    "junior associate": 4,
  };

  useEffect(() => {
    fetchUserAndDepartment();
  }, []);

  useEffect(() => {
    if (departmentName) {
      fetchDepartmentMembers();
    }
  }, [departmentName]);

  const fetchUserAndDepartment = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("token");
      
      // Fetch user data to get their department
      const response = await axios.get(`${API.TICKETS}/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("User data:", response.data);
      
      const userData = response.data.user;
      setUser(userData);
      setDepartmentName(userData.department);
      
    } catch (err) {
      console.error("Error fetching user data:", err);
      setError(err.response?.data?.message || "Failed to fetch user data");
      setLoading(false);
    }
  };

  const fetchDepartmentMembers = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("token");
      
      const response = await axios.get(
        `${API.DEPARTMENTS}/${departmentName}/members`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Department data:", response.data);
      
      // Transform the data to match our component structure
      const transformedMembers = response.data.members.map(member => ({
        id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
        assignedTickets: member.assignedTickets || 0,
        raisedTickets: member.raisedTickets || 0,
      }));

      setEmployees(transformedMembers);
      setError(null);
    } catch (err) {
      console.error("Error fetching department members:", err);
      setError(err.response?.data?.message || "Failed to fetch department members");
    } finally {
      setLoading(false);
    }
  };

  // Group employees by role
  const groupedEmployees = employees.reduce((acc, employee) => {
    const role = employee.role;
    if (!acc[role]) {
      acc[role] = [];
    }
    acc[role].push(employee);
    return acc;
  }, {});

  // Sort roles by hierarchy
  const sortedRoles = Object.keys(groupedEmployees).sort(
    (a, b) => roleHierarchy[a] - roleHierarchy[b]
  );

  // Capitalize role names for display
  const capitalizeRole = (role) => {
    if (role === "HOD") return "HOD";
    return role
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar userName={user?.name} />
      
      <div className="flex flex-1">
        <Sidebar />
        
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-800">
                {departmentName ? `${capitalizeRole(departmentName)} Department Members` : "Loading..."}
              </h1>
              <button
                onClick={fetchDepartmentMembers}
                disabled={!departmentName}
                className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Refresh
              </button>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-700 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading department members...</p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="bg-red-100 border-2 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6">
                <p className="font-semibold">Error:</p>
                <p>{error}</p>
                <button
                  onClick={fetchUserAndDepartment}
                  className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Display employees grouped by role */}
            {!loading && !error && sortedRoles.map((role) => (
              <div key={role} className="mb-10">
                {/* Role Header */}
                <div className="bg-blue-700 text-white px-6 py-3 rounded-lg mb-4">
                  <h2 className="text-2xl font-bold">{capitalizeRole(role)}</h2>
                  <p className="text-sm opacity-90">
                    {groupedEmployees[role].length} member(s)
                  </p>
                </div>

                {/* Employee Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupedEmployees[role].map((employee) => (
                    <EmployeeCard key={employee.id} employee={employee} />
                  ))}
                </div>
              </div>
            ))}

            {/* Empty State */}
            {!loading && !error && employees.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-xl">No employees found in this department</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Department;