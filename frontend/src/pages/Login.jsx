// import { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import axios from "axios";
// import { API } from "../utils/URL";
// import TextInput from "../components/TextInput";
// import Navbar from "../components/Navbar";

// const Login = () => {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({
//     email: "",
//     password: "",
//   });
//   const [loading, setLoading] = useState(false);

//   const handleChange = (key, value) => {
//     setForm((prev) => ({ ...prev, [key]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const res = await axios.post(API.AUTH.LOGIN, form);
//       alert(res.data.message || "Login successful! ✅");
//       console.log("Response:", res.data);
      
//       // Store token if needed
//       localStorage.setItem("token", res.data.token);
      
//       // Navigate to dashboard or home page
//       // navigate("/dashboard");
      
//     } catch (error) {
//       const errorMessage = error.response?.data?.message || "Login failed! ❌";
//       alert(errorMessage);
//       console.error("Error:", error.response?.data || error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-blue-700 flex flex-col">
//       <Navbar />
      
//       <div className="flex flex-1 items-center justify-center px-4 py-8">
//         <form
//           onSubmit={handleSubmit}
//           className="bg-white w-full max-w-md p-10 rounded-lg shadow-2xl"
//         >
//           <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
//             Welcome Back
//           </h2>

//           <div className="flex flex-col gap-5">
//             <TextInput
//               label="Email:"
//               type="email"
//               placeholder="Enter your email"
//               value={form.email}
//               setValue={(v) => handleChange("email", v)}
//             />

//             <TextInput
//               label="Password:"
//               type="password"
//               placeholder="Enter your password"
//               value={form.password}
//               setValue={(v) => handleChange("password", v)}
//             />

//             <button
//               type="submit"
//               disabled={loading}
//               className={`mt-4 bg-blue-700 text-white py-3 px-6 rounded font-semibold transition-colors shadow-md ${
//                 loading 
//                   ? "opacity-50 cursor-not-allowed" 
//                   : "hover:bg-blue-800"
//               }`}
//             >
//               {loading ? "Logging in..." : "Login"}
//             </button>
//           </div>

//           <div className="mt-6 text-center">
//             <p className="text-gray-600 text-sm">
//               Don't have an account?{" "}
//               <Link 
//                 to="/signup" 
//                 className="text-blue-700 font-semibold hover:underline"
//               >
//                 Sign up
//               </Link>
//             </p>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Login;

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { API } from "../utils/URL";
import TextInput from "../components/TextInput";
import Navbar from "../components/Navbar";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(API.AUTH.LOGIN, form);
      const { message, token, role } = res.data;

      alert(message || "Login successful! ✅");
      console.log("Response:", res.data);

      // ✅ Store auth data in cookies
      Cookies.set("token", token, { expires: 1 }); // expires in 1 day
      if (role) Cookies.set("role", role, { expires: 1 });

      // ✅ Redirect to secured HomePage
      navigate("/home", { replace: true });
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Login failed! ❌";
      alert(errorMessage);
      console.error("Error:", error.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-700 flex flex-col">
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <form
          onSubmit={handleSubmit}
          className="bg-white w-full max-w-md p-10 rounded-lg shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
            Welcome Back
          </h2>

          <div className="flex flex-col gap-5">
            <TextInput
              label="Email:"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              setValue={(v) => handleChange("email", v)}
            />

            <TextInput
              label="Password:"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              setValue={(v) => handleChange("password", v)}
            />

            <button
              type="submit"
              disabled={loading}
              className={`mt-4 bg-blue-700 text-white py-3 px-6 rounded font-semibold transition-colors shadow-md ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-blue-800"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-blue-700 font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;