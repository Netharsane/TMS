// Candidates
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCandidateById, updateCandidate, getDropdownData } from '../Services/api';
import Button from '../Components/Button';
import LoadingSpinner from '../Components/LoadingSpinner';
import 'react-datepicker/dist/react-datepicker.css';
import Modal from '../Components/Modal';

interface Candidate {
  CandidateID: string;
  Name: string;
  Mobile: string;
  Email: string;
  NIC: string;
  CDS1: string;
  AVO: string;
  CDS2: string;
  Designation: string;
  Code: string;
  AppointmentDate: string;
  Channel: string;
  Zone: string;
  Region: string;
  Branch: string;
  Status: string;
  PreferredLanguage: string;
}

interface DropdownItem {
  channel: string;
  zone: string;
  region: string;
  branch: string;
}

const labelMapping: Record<string, string> = {
  AVO: "AVO",
  Name: "Candidate Name",
};

const EditCandidate: React.FC = () => {
  const navigate = useNavigate();
  const { CandidateID } = useParams<{ CandidateID: string }>();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dropdownData, setDropdownData] = useState<DropdownItem[]>([]);
  const [channels, setChannels] = useState<string[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [formErrors, setFormErrors] = useState<any>({});
  const radioOptions = ['Yes', 'No'];
  const [showModal, setShowModal] = useState(false);
  
  useEffect(() => {
    const fetchDropdownOptions = async () => {
      try {
        const response = await getDropdownData();        
        const dropdownData = response.dropdownData as DropdownItem[];
        if (Array.isArray(dropdownData)) {
          setDropdownData(dropdownData);
          
          const uniqueChannels = [...new Set(dropdownData.map((item) => item.channel))];
          setChannels(uniqueChannels);
  
          const uniqueZones = [...new Set(dropdownData.map((item) => item.zone))];
          setZones(uniqueZones);
  
          const uniqueRegions = [...new Set(dropdownData.map((item) => item.region))];
          setRegions(uniqueRegions);
  
          const uniqueBranches = [...new Set(dropdownData.map((item) => item.branch))];
          setBranches(uniqueBranches);
        } else {
          setError('Unexpected data format');
        }
      } catch {
        setError('Error fetching dropdown options');
      }
    };

    fetchDropdownOptions();
  }, []);

  useEffect(() => {
    const fetchCandidateDetails = async () => {
      try {
        const response = await getCandidateById(CandidateID || '');
        if (response.Status === 'Success') {
          const candidateDetails = response.candidateDetails;
          if (!candidateDetails.AppointmentDate) {
            candidateDetails.AppointmentDate = ''; 
          }
          setCandidate(candidateDetails);
        } else {
          setError('Candidate not found');
        }
      } catch {
        setError('Error fetching candidate details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCandidateDetails();
  }, [CandidateID]);

  useEffect(() => {
    if (candidate) {
      const filteredZones = [...new Set(dropdownData.filter(item => item.channel === candidate.Channel).map(item => item.zone))];
      setZones(filteredZones);

      const filteredRegions = [...new Set(dropdownData.filter(item => item.zone === candidate.Zone).map(item => item.region))];
      setRegions(filteredRegions);

      const filteredBranches = [...new Set(dropdownData.filter(item => item.region === candidate.Region).map(item => item.branch))];
      setBranches(filteredBranches);
    }
  }, [candidate, dropdownData]);

  const handleInputChange = (key: keyof Candidate, value: string) => {
    if (candidate) {
      let updatedCandidate = { ...candidate, [key]: value };
      if (key === 'Channel') {
        updatedCandidate = { ...updatedCandidate, Zone: '', Region: '', Branch: '' };
      } else if (key === 'Zone') {
        updatedCandidate = { ...updatedCandidate, Region: '', Branch: '' };
      } else if (key === 'Region') {
        updatedCandidate = { ...updatedCandidate, Branch: '' };
      }
      setCandidate(updatedCandidate);
    }
  };

  const validateForm = (): boolean => {
    const errors: any = {};
    if (!candidate?.Name) errors.Name = 'Candidate Name is required';
    if (!candidate?.Mobile){ 
      errors.Mobile = 'Mobile number is required';
    } else {
      let mobile = candidate.Mobile.trim();
      if(mobile.startsWith('0')) {
        if (!/^\d{10}$/.test(mobile)) {
          errors.Mobile = 'Mobile number must be 10 digits.';
        }
      } else {
        mobile = '0' + mobile;
        if (!/^\d{10}$/.test(mobile)) {
          errors.Mobile = 'Mobile number must be 10 digits.';
        }
      }
    }
    if (!candidate?.Email) {
      errors.Email = 'Email is required.';
    } else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(candidate?.Email)) {
      errors.Email = 'Please enter a valid email address.';
    }
    if (!candidate?.Zone) errors.Zone = 'Zone is required';
    if (!candidate?.Region) errors.Region = 'Region is required';
    if (!candidate?.Branch) errors.Branch = 'Branch is required';
    if (!candidate?.Channel) errors.Channel = 'Channel is required';
    if (!candidate?.PreferredLanguage) errors.PreferredLanguage = 'Preferred Language is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return; 
    setShowModal(true);
  };

  const handleConfirmUpdate = async () => {
    if (candidate) {
      try {
        const response = await updateCandidate(CandidateID || '', candidate);
        if (response.Status === 'Success') {
          // alert('Candidate details updated successfully');
          navigate(`/candidates`);
        } else {
          setError('Failed to update candidate details');
        }
      } catch {
        setError('Error updating candidate details');
      }
    }
      setShowModal(false);
  };

  const handleCancelUpdate = () => {
    setShowModal(false);
  };

  const renderRadioOptions = (key: keyof Candidate, value: string) => {
    return radioOptions.map((option) => (
      <div key={option} className="mr-4 flex items-center">
        <input
          type="radio"
          id={`${key}-${option}`}
          name={key}
          value={option}
          checked={value === option}
          onChange={() => handleInputChange(key, option)}
          className="mr-2"
        />
        <label htmlFor={`${key}-${option}`} className="font-medium">
          {option}
        </label>
      </div>
    ));
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div>{error}</div>;

  return (
    <div className="min-h-screen flex flex-col justify-between p-10 bg-gray-100 dark:bg-gray-800 rounded-md">
      <div>
        <div className="p-8 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300 max-w-4xl mx-auto">
          <h2 className="text-3xl font-semibold mb-8 mt-5 text-center dark:text-slate-300">Edit Candidate Details</h2>
          {candidate && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Non-editable fields */}
              <div className="mb-4 px-2">
                <label className="block mb-1 font-medium text-gray-600 dark:text-gray-500">Candidate ID</label>
                <input type="text" value={candidate.CandidateID} readOnly
                  className="w-full bg-gray-200 text-gray-500 italic py-2 px-5 rounded-md shadow-sm dark:bg-slate-700 dark:text-gray-400"
                />
              </div>
              <div className="mb-4 px-2">
                <label className="block mb-1 font-medium text-gray-600 dark:text-gray-500">NIC</label>
                <input type="text" value={candidate.NIC} readOnly
                  className="w-full bg-gray-200 text-gray-500 italic py-2 px-5 rounded-md shadow-sm dark:bg-slate-700 dark:text-gray-400"
                />
              </div>
              <div className="mb-4 px-2">
                <label className="block mb-1 font-medium text-gray-600 dark:text-gray-500">Code</label>
                <input type="text" value={candidate.Code} readOnly
                  className="w-full bg-gray-200 text-gray-500 italic py-2 px-5 rounded-md shadow-sm dark:bg-slate-700 dark:text-gray-400"
                />
              </div>
              <div className="mb-4 px-2">
                <label className="block mb-1 font-medium text-gray-600 dark:text-gray-500">Appointment Date</label>
                <input type="text" value={candidate.AppointmentDate} readOnly
                  className="w-full bg-gray-200 text-gray-500 italic py-2 px-5 rounded-md shadow-sm dark:bg-slate-700 dark:text-gray-400"
                />
              </div>
              <div className="mb-4 px-2">
                <label className="block mb-1 font-medium text-gray-600 dark:text-gray-500">Status</label>
                <input type="text" value={candidate.Status} readOnly
                  className="w-full bg-gray-200 text-gray-500 italic py-2 px-5 rounded-md shadow-sm dark:bg-slate-700 dark:text-gray-400"
                />
              </div>

              {/* Editable fields */}
              {Object.entries(candidate).map(([key, value]) => {
                if (['CandidateID', 'NIC', 'Code', 'Status', 'AppointmentDate'].includes(key)) {
                  return null; 
                }

                const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
                  handleInputChange(key as keyof Candidate, e.target.value);
                };

                if (key === 'Designation') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">
                        Designation
                      </label>
                      <div className="flex space-x-4 gap-3 mt-2">
                        {['Leader', 'Agent'].map((option) => (
                          <div key={option} className="mr-4 flex items-center">
                            <input
                              type="radio"
                              id={`Designation-${option}`}
                              name="Designation"
                              value={option}
                              checked={value === option}
                              onChange={() => handleInputChange('Designation' as keyof Candidate, option)}
                              className="mr-2"
                            />
                            <label htmlFor={`Designation-${option}`} className="font-medium">
                              {option}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }                

                if (key === 'Channel') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <select value={value} onChange={handleChange}
                        className="w-full bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800"
                      >
                        <option value="">Select {key}</option>
                        {channels.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      {formErrors[key] && (
                        <div className="flex items-center mt-2 text-sm text-red-600">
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
                          <span className="font-semibold">{formErrors[key]}</span>
                        </div>
                      )}
                    </div>
                  );
                } 

                if (key === 'Zone') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <select value={value} onChange={handleChange}
                        className="w-full bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800"
                      >
                        <option value="">Select {key}</option>
                        {zones.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      {formErrors[key] && (
                        <div className="flex items-center mt-2 text-sm text-red-600">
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
                          <span className="font-semibold">{formErrors[key]}</span>
                        </div>
                      )}
                    </div>
                  );
                } 

                if (key === 'Region') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <select value={value} onChange={handleChange}
                        className="w-full bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800"
                      >
                        <option value="">Select {key}</option>
                        {regions.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      {formErrors[key] && (
                        <div className="flex items-center mt-2 text-sm text-red-600">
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
                          <span className="font-semibold">{formErrors[key]}</span>
                        </div>
                      )}
                    </div>
                  );
                } 
                
                if (key === 'Branch') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <select value={value} onChange={handleChange}
                        className="w-full bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800"
                      >
                        <option value="">Select {key}</option>
                        {branches.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      {formErrors[key] && (
                        <div className="flex items-center mt-2 text-sm text-red-600">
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
                          <span className="font-semibold">{formErrors[key]}</span>
                        </div>
                      )}
                    </div>
                  );
                } 

                if (key === 'PreferredLanguage') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">
                        PreferredLanguage
                      </label>
                      <div className="flex space-x-4 gap-3 mt-2">
                        {['English', 'Sinhala', 'Tamil'].map((option) => (
                          <div key={option} className="mr-4 flex items-center">
                            <input
                              type="radio"
                              id={`PreferredLanguage-${option}`}
                              name="PreferredLanguage"
                              value={option}
                              checked={value === option}
                              onChange={() => handleInputChange('PreferredLanguage' as keyof Candidate, option)}
                              className="mr-2"
                            />
                            <label htmlFor={`PreferredLanguage-${option}`} className="font-medium">
                              {option}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                } 
                
                if ([ 'CDS1', 'AVO', 'CDS2'].includes(key)) {
                  return (
                    <div key={key} className="mb-4 px-5">
                      <label className="block mb-1 font-medium">{labelMapping[key] || key}</label>
                      <div className="flex space-x-4 gap-3 mt-2"> {renderRadioOptions(key as keyof Candidate, value)} </div>
                    </div>
                  );
                }

                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium">{labelMapping[key] || key} </label>
                    <input type="text" value={value} onChange={(e) => handleInputChange(key as keyof Candidate, e.target.value)}
                      className="w-full bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800"
                    />
                    {formErrors[key] && (
                      <div className="flex items-center mt-2 text-sm text-red-600">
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
                        <span className="font-semibold">{formErrors[key]}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      <div className='flex justify-end space-x-3 mt-1 max-w-4xl mx-auto'>
        <Button onClick={handleSubmit} className='ml-2'> Save Changes </Button>
        <Button onClick={() => navigate(-1)} className='ml-2'> Cancel </Button>
      </div>

      {/* Confirmation Modal */}
      <Modal
        show={showModal}
        onClose={handleCancelUpdate}
        onConfirm={handleConfirmUpdate}
        title="Confirm Update"
      >
        <p>Are you sure you want to update the candidate details?</p>
      </Modal>

    </div>
  );
};

export default EditCandidate;
