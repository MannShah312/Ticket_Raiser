// src/components/EmployeeCard.jsx
const EmployeeCard = ({ employee }) => {
  return (
    <div className="bg-white border-4 border-black rounded-lg p-6 hover:shadow-lg transition-shadow">
      <div className="space-y-3">
        <h3 className="text-xl font-bold text-gray-800">{employee.name}</h3>
        
        <div className="space-y-1 text-gray-700">
          <p>
            <span className="font-semibold">Email:</span> {employee.email}
          </p>
          <p>
            <span className="font-semibold">Position:</span> {employee.role}
          </p>
        </div>

        <div className="flex gap-4 pt-2 border-t-2 border-gray-200">
          <div className="flex-1">
            <p className="text-sm text-gray-600">Assigned Tickets</p>
            <p className="text-2xl font-bold text-blue-700">
              {employee.assignedTickets || 0}
            </p>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-600">Raised Tickets</p>
            <p className="text-2xl font-bold text-green-700">
              {employee.raisedTickets || 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeCard;