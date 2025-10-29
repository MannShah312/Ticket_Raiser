// src/components/EmployeeDetails.jsx
const EmployeeDetails = ({ user }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4">Employee Details</h2>
      <div className="space-y-2">
        <p><span className="font-semibold">Name:</span> {user.name}</p>
        <p><span className="font-semibold">Email:</span> {user.email}</p>
        <p><span className="font-semibold">Role:</span> {user.role}</p>
        <p><span className="font-semibold">Department:</span> {user.department}</p>
      </div>
    </div>
  );
};

export default EmployeeDetails;