

const TextInput = ({ label, placeholder, value, setValue, type = "text" }) => (
  <div className="flex flex-col gap-1">
    <label className="font-semibold text-gray-700 text-sm">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      className="p-3 border-2 border-gray-800 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
      required
    />
  </div>
);
export default TextInput;