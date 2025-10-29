

import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Navbar from "../components/LoggedInNavbar";
import Sidebar from "../components/Sidebar";
import { API } from "../utils/URL";

export default function CreateTicket() {
  const [user, setUser] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    department: "",
    priority: "Low",
  });
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [attachments, setAttachments] = useState([]); // URLs from Cloudinary

  useEffect(() => {
    fetchUserAndDepartments();
  }, []);

  const fetchUserAndDepartments = async () => {
    try {
      const token = Cookies.get("token");
      const userResponse = await axios.get(`${API.TICKETS}/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = userResponse.data.user;
      setUser(userData);

      const deptResponse = await axios.get(API.DEPARTMENTS, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (deptResponse.data.departments) {
        setDepartments(deptResponse.data.departments);
        const userDept = deptResponse.data.departments.find(
          (dept) => dept.name === userData.department
        );
        if (userDept) {
          setFormData((prev) => ({ ...prev, department: userDept.name }));
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load data",
      });
    } finally {
      setFetchingData(false);
    }
  };

  const openCloudinaryWidget = () => {
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: "port.meta.env.VITE_CLOUD_NAME", // Replace with your Cloudinary name
        uploadPreset: "port.meta.env.VITE_UPLOAD_PRESET", // Replace with your unsigned preset
        multiple: true,
        maxFiles: 5,
        sources: ["local", "camera", "url"],
        resourceType: "auto",
        maxFileSize: 5000000, // 5MB
      },
      (error, result) => {
        if (!error && result && result.event === "success") {
          setAttachments((prev) => [...prev, result.info.secure_url]);
        }
      }
    );
    widget.open();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setMessage({ type: "error", text: "Please enter a ticket title" });
      return;
    }

    if (!formData.department) {
      setMessage({ type: "error", text: "Please select a department" });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const token = Cookies.get("token");

      const response = await axios.post(
        `${API.TICKETS}/create`,
        { ...formData, attachments }, // Send Cloudinary URLs
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({
        type: "success",
        text: response.data.message || "Ticket created successfully!",
      });

      setFormData({
        title: "",
        description: "",
        department: user?.department || "",
        priority: "Low",
      });
      setAttachments([]);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to create ticket",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <Navbar userName={user?.name || "User"} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-blue-700 text-white p-6 rounded-t-lg">
              <h1 className="text-2xl font-bold text-center">Raise a Ticket</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-b-lg shadow-lg">
              {!fetchingData && (
                <>
                  {message.text && (
                    <div
                      className={`mb-6 p-4 rounded-lg ${
                        message.type === "success"
                          ? "bg-green-100 text-green-800 border border-green-300"
                          : "bg-red-100 text-red-800 border border-red-300"
                      }`}
                    >
                      {message.text}
                    </div>
                  )}

                  {/* Title */}
                  <div>
                    <label className="block text-lg font-semibold mb-2">
                      Title: <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, title: e.target.value }))
                      }
                      className="w-full px-4 py-3 border-2 border-black rounded-md"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-lg font-semibold mb-2">Description:</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, description: e.target.value }))
                      }
                      rows={4}
                      className="w-full px-4 py-3 border-2 border-black rounded-md"
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-lg font-semibold mb-2">
                      Department: <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, department: e.target.value }))
                      }
                      className="w-full px-4 py-3 border-2 border-black rounded-md"
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-lg font-semibold mb-2">Priority:</label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, priority: e.target.value }))
                      }
                      className="w-full px-4 py-3 border-2 border-black rounded-md"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  {/* Attachments */}
                  <div>
                    <label className="block text-lg font-semibold mb-2">
                      Attachments (Cloudinary):
                    </label>
                    <button
                      type="button"
                      onClick={openCloudinaryWidget}
                      className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Upload Files
                    </button>

                    {attachments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {attachments.map((url, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline"
                            >
                              View file {index + 1}
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>


                  {/* Submit */}
                  <div className="flex justify-center pt-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-blue-700 text-white font-semibold rounded-lg"
                    >
                      {loading ? "Submitting..." : "Submit Ticket"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}