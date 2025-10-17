// Reports, CreateAssessment, ChangeNewAssessment
import React from 'react';

export interface DropdownOption {
  label: string;
  value: string;
  subOptions?: DropdownOption[];
}

interface DropdownProperties {
  name: string;
  value: string;
  options: DropdownOption[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  className?: string;
}

const Dropdown: React.FC<DropdownProperties> = ({ name, value, options, onChange, className }) => {
  return (
    <div className={`mb-4 ${className}`}>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-gray-300"
      >
        <option value="">Select {name}</option>
        {options.map((option) =>
          option.subOptions ? (
            <optgroup key={option.value} label={option.label}>
              {option.subOptions.map((subOption) => (
                <option key={subOption.value} value={subOption.value}>
                  {subOption.label}
                </option>
              ))}
            </optgroup>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          )
        )}
      </select>
    </div>
  );
};

export default Dropdown;
