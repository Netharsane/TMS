// Candidates 
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Button from '../Components/Button';
import { createCandidateBulk } from '../Services/api'; 

const BulkAdd: React.FC = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<{ file: File | null; error: string | null; validationErrors: string[] }>({
    file: null,
    error: null,
    validationErrors: [],
  });

  const requiredFields = ["Name", "Mobile", "Email", "NIC", "Zone", "Region", "Branch", "Channel", "PreferredLanguage"];
  const [showPopup, setShowPopup] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;
    setState((prevState) => ({ ...prevState, file: selectedFile, error: null, validationErrors: [] }));
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);
      console.log('Excel data in JSON format:', jsonData);

      const errors = validateData(jsonData);
      if (errors.length > 0) {
        setState((prevState) => ({ ...prevState, validationErrors: errors }));
      } else {
        handleSendData(jsonData);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const validateData = (data: any[]): string[] => {
    const errors: string[] = [];
    if (data.length === 0) {
      errors.push("The uploaded file is empty.");
      return errors;
    }
    const seenNICs: Set<string> = new Set();
    data.forEach((row, index) => {
      requiredFields.forEach((field) => {
        if (!row[field] || row[field].toString().trim() === "") {
          errors.push(`Row ${index + 2}: ${field} is required.`);
        }
      });
      if (row["Mobile"] && !/^\d{9}$/.test(row["Mobile"])) {
        errors.push(`Row ${index + 2}: Mobile number must be 10 digits.`);
      }
      if (row["Email"] && !/\S+@\S+\.\S+/.test(row["Email"])) {
        errors.push(`Row ${index + 2}: Invalid email format.`);
      }
      if (row["AppointmentDate"] && isNaN(Date.parse(row["AppointmentDate"]))) {
        errors.push(`Row ${index + 2}: Invalid date format for AppointmentDate.`);
      }
      if (row["PreferredLanguage"]) {
        const validLanguages = ["English", "Sinhala", "Tamil"]; // adjust as needed
        if (!validLanguages.includes(row["PreferredLanguage"].toString().trim())) {
          errors.push(`Row ${index + 2}: Invalid PreferredLanguage. Must be one of: ${validLanguages.join(', ')}.`);
        }
      }
      if (row["NIC"]) {
        const nic = row["NIC"].toString().trim();
        if (nic.length === 10) {
          const nicPattern = /^[0-9]{9}[VvXx]$/;
          if (!nicPattern.test(nic)) {
            errors.push(`Row ${index + 2}: Please enter correct NIC number.`);
          }
        } else if (nic.length === 12) {
          const nicPattern = /^[0-9]{12}$/;
          if (!nicPattern.test(nic)) {
            errors.push(`Row ${index + 2}: NIC must be 12 digits long.`);
          }
        } else {
          errors.push(`Row ${index + 2}: NIC must be either 10 or 12 characters long.`);
        }        
        if (seenNICs.has(nic)) {
          errors.push(`Row ${index + 2}: Duplicate NIC found in file.`);
        } else {
          seenNICs.add(nic);
        }
      }
    });
    return errors;
  };

  const handleSendData = async (jsonData: any) => {
    try {
      const response = await createCandidateBulk(jsonData);
      if (response.Status === 'Success') {
        console.log('Candidates created successfully: ', response);
        setShowPopup(true);
      } else {
        setState((prevState) => ({
          ...prevState,
          error: 'Failed to create candidates! NIC or Code already exist!',
        }));
      }
    } catch (error) {
      setState((prevState) => ({ ...prevState, error: 'Error sending data to backend' }));
    }
  };

  const handleFileSubmit = () => {
    if (state.file) {
      processFile(state.file);
    } else {
      setState((prevState) => ({ ...prevState, error: 'No file selected' }));
    }
  };

  return (
    <div className="max-h-screen flex flex-col items-center justify-center dark:text-slate-300 mt-5">
      <div className="flex justify-between items-center w-full max-w-4xl p-4">
        <h1 className="font-semibold">
          Upload Excel File
        </h1>
        <a href="/assets/Templates/BulkCandidateTemplate.xlsx" download>
          <Button className='mb-5'>
            Download Template
          </Button>
        </a>
      </div>
      <div className="w-full max-w-4xl bg-white p-8 rounded-lg shadow-lg dark:bg-slate-800">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center">
          <input
            id="file-upload"
            type="file"
            accept=".xlsx, .xls"
            className="hidden"
            onChange={handleFileUpload}
          />
          <label
            htmlFor="file-upload"
            className="bg-CustomYellow text-white px-4 py-2 rounded-md cursor-pointer mt-4
            focus:outline-none text-sm font-semibold text-center transition-transform
            duration-300 ease-in-out transform hover:scale-105"
          >
            Select file
          </label>
          {state.file && <p className="mt-4 text-gray-500 dark:text-slate-300">{state.file.name} selected</p>}
        </div>
      </div>
      {state.error && 
        <div className="flex mt-4 items-center text-red-600 dark:text-red-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10c0-4.418-3.582-8-8-8s-8 3.582-8 8 3.582 8 8 8 8-3.582 8-8zm-9 3a1 1 0 110-2h2a1 1 0 110 2H9zm0-4a1 1 0 110-2h2a1 1 0 110 2H9z"
              clipRule="evenodd"
            />
          </svg>
          <span className="font-semibold">{state.error}</span>
        </div>
      }

      {state.validationErrors.length > 0 && (
        <div className="mt-6 p-5 pr-8 border-l-4 border-red-500 bg-red-100 text-red-700 dark:bg-red-200 rounded-md shadow-md animate-fade-in">
          <div className="flex items-start space-x-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-red-600 mt-0.5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10c0 4.418-3.582 8-8 8s-8-3.582-8-8 3.582-8 8-8 8 3.582 8 8zm-9-3a1 1 0 110-2h2a1 1 0 110 2H9zm0 4a1 1 0 110-2h2a1 1 0 110 2H9z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="font-semibold text-lg">
                Validation Errors
              </h3>
              <ul className="list-disc pl-6 mt-1 space-y-1 text-red-600">
                {state.validationErrors.map((err, idx) => (
                  <li key={idx} className="text-sm">{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <Button onClick={handleFileSubmit} className="mt-8">
        Upload and Process
      </Button>

      {/* Success Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-green-600">
              Success
            </h3>
            <p>Candidates created successfully!</p>
            <div className="flex justify-end mt-4">
              <Button 
                onClick={() => {
                  setShowPopup(false)
                  navigate('/candidates');
                }}
              >
                OK
              </Button>
            </div>
          </div>
        </div>
      )} 
    </div>
  );
};

export default BulkAdd;