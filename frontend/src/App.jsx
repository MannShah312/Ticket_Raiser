// import { BrowserRouter, Routes, Route } from "react-router-dom";
// // import Login from "./pages/Login";
// import Signup from "./pages/Signup";

// function App() {

//   return (
//     <BrowserRouter>
//       <Routes>
//         {/* <Route path="/" element={<Login />} /> */}
//         <Route path="/signup" element={<Signup />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }
// export default App;


import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./utils/ProtectedRoutes";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Home from "./pages/Home";
import DepartmentMembers from "./pages/DepartmentMembers";
import RaiseTicket from "./pages/CreateTicket";
import Department from "./pages/Department";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/home" element={<ProtectedRoute> <Home /> </ProtectedRoute>} />
        <Route path="/members" element={<ProtectedRoute> <DepartmentMembers /> </ProtectedRoute>} />
        <Route path="/raiseticket" element={<ProtectedRoute> <RaiseTicket /> </ProtectedRoute>} />
        <Route path="/department" element={<ProtectedRoute> <Department /> </ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;