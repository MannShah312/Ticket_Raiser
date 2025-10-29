// // src/components/Navbar.jsx
// const LoggedInNavbar = ({ userName }) => {
//   // Get initials from user name
//   const getInitials = (name) => {
//     if (!name) return "U";
//     return name
//       .split(" ")
//       .map(word => word[0])
//       .join("")
//       .toUpperCase()
//       .slice(0, 2);
//   };

//   return (
//     <nav className="bg-blue-700 text-white px-6 py-4 shadow-md flex justify-between items-center">
//       <h1 className="text-xl font-bold">Ticket Resolver</h1>
//       <div className="w-10 h-10 rounded-full bg-white text-blue-700 flex items-center justify-center font-bold text-sm">
//         {getInitials(userName)}
//       </div>
//     </nav>
//   );
// };

// export default LoggedInNavbar;

import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const LoggedInNavbar = ({ userName }) => {
  const navigate = useNavigate();

  // Get initials from user name
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Handle logout
  const handleLogout = () => {
    Cookies.remove("token"); // remove token cookie
    localStorage.removeItem("token"); // optional: remove from localStorage too
    navigate("/"); // redirect to login
  };

  return (
    <nav className="bg-blue-700 text-white px-6 py-4 shadow-md flex justify-between items-center">
      {/* Left: Brand */}
      <h1 className="text-xl font-bold">Ticket Resolver</h1>

      {/* Right: Profile + Logout */}
      <div className="flex items-center gap-4">
        {/* Profile circle */}
        <div className="w-10 h-10 rounded-full bg-white text-blue-700 flex items-center justify-center font-bold text-sm">
          {getInitials(userName)}
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="bg-white text-blue-700 px-4 py-2 rounded font-semibold hover:bg-blue-100 transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default LoggedInNavbar;