const PasswordInput = ({ label, placeholder, value, setValue }) => {
  return (
    <div className="textInputDiv flex flex-col w-full">
      <label htmlFor={label} className="font-semibold text-gray-700">{label}</label>
      <input
        type="password"
        placeholder={placeholder}
        className="p-2 border border-gray-300 rounded placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#093FB4]"
        id={label}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
};
export default PasswordInput;