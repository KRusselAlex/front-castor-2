import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const CheckoutPhoneInput = ({ 
  className, 
  value, 
  onChange, 
  onBlur, 
  name, 
  ...props 
}) => {
  return (
    <PhoneInput 
      {...props}
      country="cm"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      containerClass="w-full"
      buttonClass="bg-white !border-gray-200 !border-r-0 !rounded-r-none !h-9 mt-1 ml-1 cursor-not-allowed"
      dropdownClass="!bg-white !border-gray-200"
      searchClass="!bg-white !border-gray-200 !text-gray-700"
      countryCodeEditable={false}
      specialLabel=""
      enableCountryCode={true}
      autoFormat={true}
      disableDropdown={true}
      inputProps={{
        name,
        className: `w-full pl-12 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors ${className || ''}`
      }}
    />
  );
};

export { CheckoutPhoneInput };
