// const Sidebar = () => {
//   return (
//     <div className="w-64 bg-white border-r-4 border-black h-screen p-6 sticky top-0">
//       <div className="space-y-6">
//         <div>
//           <h3 className="font-bold text-2xl mb-2">Department</h3>
//         </div>
//         <div>
//           <h3 className="font-bold text-2xl mb-2">Notifications</h3>
//         </div>
//         <div>
//           <h3 className="font-bold text-2xl mb-2">Dept Members</h3>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;

import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, Home, Bell, Users, Building, Ticket } from "lucide-react"; // icons

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: "Home", path: "/home", icon: <Home size={20} /> },
    { name: "Department", path: "/department", icon: <Building size={20} /> },
    { name: "Raise Ticket", path: "/raiseticket", icon: <Ticket size={20} /> },
    { name: "Dept Members", path: "/members", icon: <Users size={20} /> },
  ];

  return (
    <div
      className={`${
        collapsed ? "w-20" : "w-80"
      } bg-white border-r-4 border-black h-screen p-4 sticky top-0 flex flex-col transition-all duration-300`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        {!collapsed && (
          <h2 className="text-2xl font-bold text-gray-800 transition-opacity duration-300">
            Menu
          </h2>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded hover:bg-gray-100"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Menu Items */}
      <nav className="space-y-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 font-semibold text-xl px-3 py-2 rounded-md transition-all duration-200 ${
                isActive
                  ? "bg-blue-700 text-white shadow-md"
                  : "text-gray-800 hover:bg-gray-100 hover:text-blue-700"
              }`
            }
          >
            {item.icon}
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
export default Sidebar;