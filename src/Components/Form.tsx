import React, { ReactNode, useState } from "react";
import { DropdownOption } from './Dropdown';
import { FaEyeSlash, FaEye } from "react-icons/fa";
import Tooltip from '@mui/material/Tooltip';

export interface FormField {
  label: string;
  name: string;
  type: 'text' | 'select' | 'date' | 'textarea' | 'password' | 'radio';
  placeholder?: string;
  options?: DropdownOption[];
  disabled?: boolean;
  tooltipMessage?: string; // ➕ Added for tooltip
}

export interface FormProps {
  title: string;
  formData: { [key: string]: string | Date | null };
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: () => void;
  fields: FormField[];
  showSubmitButton?: boolean;
  children?: ReactNode;
  errors?: { [key: string]: string };
}

const Form: React.FC<FormProps> = ({
  title,
  formData,
  handleChange,
  handleSubmit,
  fields,
  showSubmitButton = true,
  children,
  errors = {}
}) => {
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <div className="flex w-4/5 justify-center items-center min-h-full rounded-md bg-gray-100 dark:bg-gray-800 p-8">
      <div className="w-full max-w-3xl p-3 bg-white dark:bg-gray-900 shadow-lg rounded-lg">
        <h2 className="text-2xl font-semibold mb-6 mt-5 text-center dark:text-slate-300">{title}</h2>
        <form className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className="mb-4 w-full px-4 sm:px-6 md:px-8 lg:px-10">
              <label className="block mb-1 dark:text-slate-300">
                {typeof field.label === 'string' ? field.label : field.label}
              </label>

              {field.type === "password" ? (
                <div className="relative">
                  <input
                    className={`w-full border p-2 rounded-md shadow-sm ${errors[field.name] ? 'border-red-500' : 'border-gray-300'} dark:bg-slate-800 dark:text-slate-300`}
                    type={passwordVisible ? 'text' : 'password'}
                    name={field.name}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    disabled={field.disabled}
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-3 transform -translate-y-1/2 dark:text-slate-200"
                    onClick={() => setPasswordVisible(!passwordVisible)}
                  >
                    {passwordVisible ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              ) : field.type === "radio" ? (
                <div className="flex flex-col mx-2 text-sm">
                  {field.options?.map((option) => (
                    <label key={option.value} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        className="form-radio"
                        name={field.name}
                        value={option.value}
                        checked={formData[field.name] === option.value}
                        onChange={handleChange}
                        disabled={field.disabled}
                      />
                      <span className="dark:text-slate-300">{option.label}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === "textarea" ? (
                <textarea
                  className="w-full border border-gray-300 p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-slate-300"
                  name={field.name}
                  value={(formData[field.name] as string) || ''}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                />
              ) : field.type === "select" ? (
                field.disabled && field.tooltipMessage ? (
                  <Tooltip title={field.tooltipMessage} arrow>
                    <div>
                      <select
                        className="w-full border border-gray-300 p-2 rounded-md shadow-sm disabled:bg-gray-100 dark:bg-slate-800 dark:text-slate-300"
                        name={field.name}
                        value={(formData[field.name] as string) || ''}
                        onChange={handleChange}
                        disabled
                      >
                        <option value="">Select {field.label}</option>
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Tooltip>
                ) : (
                  <select
                    className="w-full border border-gray-300 p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-slate-300"
                    name={field.name}
                    value={(formData[field.name] as string) || ''}
                    onChange={handleChange}
                    disabled={field.disabled}
                  >
                    <option value="">Select {field.label}</option>
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )
              ) : (
                <input
                  className={`w-full border p-2 rounded-md shadow-sm ${errors[field.name] ? 'border-red-500' : 'border-gray-300'} dark:bg-slate-800 dark:text-slate-300`}
                  type={field.type}
                  name={field.name}
                  value={
                    field.type === 'date' && formData[field.name] instanceof Date
                      ? (formData[field.name] as Date).toISOString().slice(0, 10)
                      : (formData[field.name] as string || '')
                  }
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                />
              )}

              {errors[field.name] && (
                <div className="flex items-center text-red-600 text-sm mt-1 space-x-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.366-.72 1.42-.72 1.786 0l6.857 13.5A1 1 0 0116 18H4a1 1 0 01-.886-1.401l6.857-13.5zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-3a1 1 0 01-.993-.883L9 10V7a1 1 0 112 0v3a1 1 0 01-1 1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-medium">{errors[field.name]}</span>
                </div>
              )}
            </div>
          ))}
        </form>

        {children}

        {showSubmitButton && (
          <div className="flex justify-center mt-8 mb-3">
            <button
              onClick={handleSubmit}
              type="button"
              className="text-white bg-yellow-500 px-4 py-2 rounded-lg text-sm font-semibold transition-transform duration-300 ease-in-out transform hover:scale-105"
            >
              Submit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Form;
