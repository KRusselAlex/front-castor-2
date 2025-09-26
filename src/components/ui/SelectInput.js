import React, { useState } from 'react';

const SelectInput = ({ 
  options,               
  onChange,            
  defaultValue,         
  label,                
  className,             
  disabled = false,      
}) => {
  const [selectedValue, setSelectedValue] = useState(defaultValue);

  const handleChange = (event) => {
    const newValue = event.target.value;
    setSelectedValue(newValue);
    if (onChange) {
      onChange(newValue); 
    }
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {label && <label className="mb-2 text-sm text-gray-700">{label}</label>}
      <select 
        value={selectedValue}
        onChange={handleChange}
        disabled={disabled}
        className="p-2  rounded-lg bg-transparent shadow-sm focus:outline-none focus:ring-2 focus:ring-transparent disabled:bg-gray-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className='bg-transparent'>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SelectInput;
