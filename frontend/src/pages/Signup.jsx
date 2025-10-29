import { useState } from "react";
import axios from "axios";
import { API } from "../utils/URL";
import TextInput from "../components/TextInput";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const Signup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "junior associate",
    departmentName: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(API.AUTH.SIGNUP, form);
      alert(res.data.message || "Signup successful!");
      console.log("Response:", res.data);
      
      // Optional: Clear form after success
      setForm({
        name: "",
        email: "",
        password: "",
        role: "junior associate",
        departmentName: "",
      });
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Signup failed!";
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
            Create Account
          </h2>

          <div className="flex flex-col gap-5">
            <TextInput
              label="Name:"
              placeholder="Enter your name"
              value={form.name}
              setValue={(v) => handleChange("name", v)}
            />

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
              placeholder="Create a password"
              value={form.password}
              setValue={(v) => handleChange("password", v)}
            />

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-gray-700 text-sm">Role:</label>
              <select
                className="p-3 border-2 border-gray-800 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                value={form.role}
                onChange={(e) => handleChange("role", e.target.value)}
              >
                <option value="junior associate">Junior Associate</option>
                <option value="senior associate">Senior Associate</option>
                <option value="manager">Manager</option>
                <option value="HOD">HOD</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <TextInput
              label="Department Name"
              placeholder="Enter department name"
              value={form.departmentName}
              setValue={(v) => handleChange("departmentName", v)}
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
              {loading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;