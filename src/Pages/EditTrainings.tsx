// Trainings
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTrainingById, updateTraining, getCandidatesByTrainingId, getDropdownData, updateTrainerRemark, getCandidates } from '../Services/api';
import Button from '../Components/Button';
import Table from '../Components/Tables/Table';
import LoadingSpinner from '../Components/LoadingSpinner';
import Modal from '../Components/Modal';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import SearchBar from '../Components/SearchBar';
import { Tooltip } from 'primereact/tooltip';

interface TrainingData {
  TrainingID: string;
  TrainingName: string;
  CreateDate: string;
  status: string;
  TrainingType: string;
  StartDate: string;
  EndDate: string;
  Description: string;
  AdminInstruction: string;
  Format: string;
  Location: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
  TrainerID: string;
  TrainerName: string;
}

interface Candidate {
  CandidateID: string;
  Name: string;
  NIC: string;
  Mobile: string;
  Status: string;
  Designation: string;
  CDS1: string;
  AVO: string;
  CDS2: string;
  Channel: string;
  Zone: string;
  Region: string;
  Branch: string;
  PreferredLanguage: string;
}

interface DropdownItem {
  channel: string;
  zone: string;
  region: string;
  branch: string;
}

const EditTrainings: React.FC = () => {
  const [trainingData, setTrainingData] = useState<TrainingData>({
    TrainingID: '',
    TrainingName: '',
    CreateDate: '',
    status: '',
    TrainingType: '',
    StartDate: '',
    EndDate: '',
    Description: '',
    AdminInstruction: '',
    Format: '',
    Location: '',
    Zone: '',
    Region: '',
    Branch: '',
    Channel: '',
    TrainerID: '',
    TrainerName: '',
  });
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [assignedCandidates, setAssignedCandidates] = useState<Candidate[]>([]);
  const [dropdownData, setDropdownData] = useState<DropdownItem[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [channels, setChannels] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const { TrainingID } = useParams<{ TrainingID: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [trainerRemark, setTrainerRemark] = useState<string>(''); 
  const [remarkError, setRemarkError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<any>({});
  const radioOptions = ['Online', 'Physical'];
  const TrainingTypeOptions = ['CDS1', 'AVO', 'CDS2'];
  const [removeCandidates, setRemoveCandidates] = useState<string[]>([]); 
  const [addCandidates, setAddCandidates] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCandidates = [
  ...assignedCandidates, 
  ...candidates.filter(candidate => 
    !assignedCandidates.some(assigned => assigned.CandidateID === candidate.CandidateID)
  )
].filter(candidate => {
  // Ensure undefined/null safety
  const cds1 = (candidate.CDS1 || '').toLowerCase();
  const cds2 = (candidate.CDS2 || '').toLowerCase();
  const avo = (candidate.AVO || '').toLowerCase();

  if (trainingData.TrainingType === 'CDS1' && cds1 !== 'no') return false;
  if (trainingData.TrainingType === 'CDS2' && cds2 !== 'no') return false;
  if (trainingData.TrainingType === 'AVO' && avo !== 'no') return false;

  const queryLower = searchQuery.toLowerCase();

  return (candidate.Name || '').toLowerCase().includes(queryLower) ||
         (candidate.CandidateID || '').toString().includes(searchQuery) ||
         (candidate.NIC || '').toString().includes(searchQuery) ||
         (candidate.Designation || '').toLowerCase().includes(queryLower) ||
         (candidate.PreferredLanguage || '').toLowerCase().includes(queryLower) ||
         (candidate.Channel || '').toLowerCase().includes(queryLower) ||
         (candidate.Zone || '').toLowerCase().includes(queryLower) ||
         (candidate.Region || '').toLowerCase().includes(queryLower) ||
         (candidate.Branch || '').toLowerCase().includes(queryLower);
});

  useEffect(() => {
    if (TrainingID) {
      fetchTrainingDetails();
      fetchCandidates();
      fetchAssignedCandidates();
      fetchAllCandidates();
    }
  }, [TrainingID]);

  useEffect(() => {
    const fetchTrainingDetail = async () => {
      try {
        const response = await getTrainingById(TrainingID!);
        if (response.Status === 'Success') {
          setTrainingData(response.trainingDetails);
          setSelectedCandidates(response.candidates.map((candidate: Candidate) => candidate.CandidateID));
        } else {
          setError('training not found');
        }
      } catch {
        console.error('Error fetching training details:', error);
        setError('Failed to fetch training details');
      } finally {
        setLoading(false);
      }
    };
    fetchTrainingDetail();
  }, [TrainingID]);

  const fetchTrainingDetails = async () => {
    try {
      const response = await getTrainingById(TrainingID!);
      setTrainingData(response.trainingDetails);
      setSelectedCandidates(response.candidates.map((candidate: Candidate) => candidate.CandidateID));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching training details:', error);
      setError('Failed to fetch training details');
    }
  };

  const fetchAssignedCandidates = async () => {
    try {
      const response = await getCandidatesByTrainingId(TrainingID!);
      setAssignedCandidates(response);  // Candidates assigned to this training
    } catch (error) {
      console.error('Error fetching assigned candidates:', error);
      setError('Failed to fetch assigned candidates');
    }
  };

  const handleDateChange = (date: Date | null, field: 'StartDate' | 'EndDate') => {
    if (trainingData) {
      setTrainingData({
        ...trainingData,
        [field]: date ? date.toISOString().split('T')[0] : '',
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: any = {};
    if (!trainingData?.TrainingName) errors.TrainingName = 'Training Name is required.';
    if (!trainingData.StartDate) errors.StartDate = 'Start Date is required';
    if (!trainingData.EndDate) errors.EndDate = 'End Date is required';
    if (new Date(trainingData.StartDate) >= new Date(trainingData.EndDate)) {
      errors.EndDate = 'End Date cannot be earlier than Start Date.';
    }
    if (!trainingData.TrainingType) errors.TrainingType = 'Training Type is required.';
    if (!trainingData.Format) errors.Format = 'Format is required.';
    if (!trainingData.Location) errors.Location = 'Location is required.';
    if (!trainingData?.Zone) errors.Zone = 'Zone is required';
    if (!trainingData?.Region) errors.Region = 'Region is required';
    if (!trainingData?.Branch) errors.Branch = 'Branch is required';
    if (!trainingData?.Channel) errors.Channel = 'Channel is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    if (TrainingID) {
      fetchTrainingDetails();
      fetchCandidates();
      fetchAllCandidates();
    }
  }, [TrainingID]);

  const fetchAllCandidates = async () => {
    try {
      const response = await getCandidates();
      setCandidates(response.output || []);
    } catch (error) {
      console.error("Error fetching candidates:", error);
      setError('Failed to fetch candidates.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await getCandidatesByTrainingId(TrainingID!);
      const selectedCandidateIds = response.map((candidate: Candidate) => candidate.CandidateID);
      setSelectedCandidates(selectedCandidateIds);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      setError('Failed to fetch candidates');
    }
  };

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
      } catch (error) {
        setError('Error fetching dropdown options');
      }
    };

    fetchDropdownOptions();
  }, []);

  useEffect(() => {
    if(trainingData) {
      const filteredZones = [...new Set(dropdownData.filter(item => item.channel === trainingData.Channel).map(item => item.zone))];
    setZones(filteredZones);

    const filteredRegions = [...new Set(dropdownData.filter(item => item.zone === trainingData.Zone).map(item => item.region))];
    setRegions(filteredRegions);

    const filteredBranches = [...new Set(dropdownData.filter(item => item.region === trainingData.Region).map(item => item.branch))];
    setBranches(filteredBranches);
    }
  }, [trainingData, dropdownData] );

  const handleInputChange = (key: keyof TrainingData, value: string) => {
    setTrainingData(prev => ({ ...prev, [key]: value }));
  };

  const handleCandidateSelection = (CandidateID: string) => {
    setSelectedCandidates((prevSelected) => {
      let newSelected = [...prevSelected];
      let updatedRemoveCandidates = [...removeCandidates];
      let updatedAddCandidates = [...addCandidates];
      
      if (prevSelected.includes(CandidateID)) {
        console.log(`Removing CandidateID: ${CandidateID}`);
        newSelected = prevSelected.filter(id => id !== CandidateID);
        updatedRemoveCandidates.push(CandidateID); 
        updatedAddCandidates = updatedAddCandidates.filter(id => id !== CandidateID);
      } else {
        console.log(`Adding CandidateID: ${CandidateID}`);
        newSelected.push(CandidateID);
        updatedAddCandidates.push(CandidateID);
      }
      setRemoveCandidates(updatedRemoveCandidates);
      setAddCandidates(updatedAddCandidates);
      return newSelected; 
    });
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setShowModal(true);
  };
  
  const handleConfirmSubmit = async () => {
    setShowModal(false);
    try {
      await handleRemarkSubmit();
      await handleUpdateTraining();
    } catch (err) {
      console.error("Error occurred while submitting:", err);
    }
  };
  
  const handleUpdateTraining = async () => {
    try {
      const updatedTrainingData = {
        ...trainingData,
        AddCandidates: selectedCandidates,
        RemoveCandidates: removeCandidates,
      };
      const response = await updateTraining(TrainingID!, updatedTrainingData);
      if (response.Status === "Success") {
        navigate("/trainings");
      } else {
        setError(`Failed to update training: ${response.Status}`);
      }
    } catch (error) {
      console.error("Error updating training:", error);
      setError("Failed to update training");
    }
  };
  
  const renderRadioOptions = (key: keyof TrainingData, value: string) => {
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
        <label htmlFor={`${key}-${option}`} className="font-medium">{option}</label>
      </div>
    ));
  };

  const renderTrainingTypeOptions= (key: keyof TrainingData, value: string) => {
    return TrainingTypeOptions.map((option) => (
      <div key={option} className="mr-1 flex items-center">
        <input
          type="radio"
          id={`${key}-${option}`}
          name={key}
          value={option}
          checked={value === option}
          onChange={() => handleInputChange(key, option)}
          className="mr-2"
        />
        <label htmlFor={`${key}-${option}`} className="font-medium">{option}</label>
      </div>
    ));
  };

  const handleRemarkChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTrainerRemark(e.target.value);
    setRemarkError(null);
  };

  const handleRemarkSubmit = async () => {
    if (!trainerRemark) {
      setRemarkError('There is no Trainer remark.');
      return;
    }
    try {
      await updateTrainerRemark(TrainingID as string, trainerRemark); 
      setTrainerRemark('');
    } catch (error) {
      console.error('Error updating trainer remark:', error);
      setRemarkError('Failed to update trainer remark.');
    }
  };

  const candidateColumns = [
    { 
      label: 'Select', 
      field: 'select', 
      cell: (row: Candidate) => (
        <input
          type="checkbox"
          onChange={() => handleCandidateSelection(row.CandidateID)}
          checked={selectedCandidates.includes(row.CandidateID)} 
        />
      )
    },
    { label: 'ID', field: 'CandidateID' },
    { label: 'Candidate Name', field: 'Name' },
    { label: 'NIC', field: 'NIC' },
    { label: 'Mobile', field: 'Mobile' },
    { label: 'Status', field: 'Status' },
    { label: 'Designation', field: 'Designation' },
    { label: 'CDS1', field: 'CDS1'},
    { label: 'AVO', field: 'AVO'},
    { label: 'CDS2', field: 'CDS2'},
    { label: 'Channel', field: 'Channel'},
    { label: 'Zone', field: 'Zone'},
    { label: 'Region', field: 'Region'},
    { label: 'Branch', field: 'Branch'},
    { label: 'Preferred Language', field: 'PreferredLanguage'},
  ];

  if (loading) {
    return <LoadingSpinner />;
  }
  
  if(error) {
    return <div> {error}</div>;
  }

  const fieldLabels: Record<keyof TrainingData, string> = {
    TrainingID: "Training ID",
    TrainingName: "Training Name",
    CreateDate: 'Create Date',
    TrainingType: 'Training Type',
    StartDate: 'Start Date',
    EndDate: 'End Date',
    AdminInstruction: 'Admin Instruction',
    TrainerID: 'Trainer ID',
    TrainerName: 'Trainer Name',
    status: '',
    Description: '',
    Format: '',
    Location: 'Location/ Link',
    Channel: '',
    Zone: '',
    Region: '',
    Branch: '', 
  };

  return (
    <div className="flex p-10 justify-center items-center min-h-full rounded-md bg-gray-100 dark:bg-gray-800">
      <div className="w-full max-w-4xl p-8 bg-white dark:bg-slate-700 shadow-lg rounded-lg">
        <div className='dark:bg-slate-800 bg-gray-50 p-2 shadow-xl rounded-lg'>
          <h2 className="text-4xl font-semibold mb-6 mt-5 text-center dark:text-slate-100">Edit Training</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-800 dark:text-slate-400 p-5">
            {Object.entries(trainingData).map(([key, value]) => {
              const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
                setTrainingData(prev => ({ ...prev, [key]: e.target.value }));
              };
              const disabledFields = ['TrainingID', 'CreateDate', 'TrainerID', 'TrainerName'];
              if (disabledFields.includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-gray-500 dark:text-gray-500">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <input
                      type="text"
                      value={value}
                      onChange={handleChange}
                      disabled
                      className="w-11/12 bg-slate-200 dark:bg-slate-700 dark:text-slate-400 py-2 px-5 rounded-md shadow-sm"
                    />
                  </div>
                );
              }

              if (key === 'Channel') {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium">{key}</label>
                    <select value={value} onChange={handleChange}
                      className="w-11/12 bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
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
                      className="w-11/12 bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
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
                      className="w-11/12 bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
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
                      className="w-11/12 bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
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

              if (['Format'].includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <div className="flex space-x-3 gap-2 mt-2 mx-4"> {renderRadioOptions(key as keyof TrainingData, value)} </div>
                  </div>
                );
              }

              if (['TrainingType'].includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <div className="flex space-x-3 gap-2 mt-2 mx-4"> {renderTrainingTypeOptions(key as keyof TrainingData, value)} </div>
                  </div>
                );
              }

              if (['StartDate'].includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <DatePicker
                      selected={trainingData.StartDate ? new Date(trainingData.StartDate) : null}
                      onChange={(date) => handleDateChange(date, 'StartDate')}
                      className="w-full bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
                      dateFormat="yyyy-MM-dd"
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
              }
            
              if (['EndDate'].includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <DatePicker
                      selected={trainingData.EndDate ? new Date(trainingData.EndDate) : null}
                      onChange={(date) => handleDateChange(date, 'EndDate')}
                      className="w-full bg-slate-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-900"
                      dateFormat="yyyy-MM-dd"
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
              }

              if (['AdminInstruction', 'Description'].includes(key)) {
                return (
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100">
                      {fieldLabels[key as keyof TrainingData] || key}
                    </label>
                    <textarea
                      value={value}
                      onChange={(e) => setTrainingData({ ...trainingData, [key]: e.target.value })}
                      className="w-11/12 h-28 bg-slate-100 dark:bg-slate-900 dark:text-slate-200 px-3 rounded-md flex-col"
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
              }
            
              return (
                <div key={key} className="mb-4 px-2">
                  <label className="block mb-1 font-medium text-slate-900 dark:text-slate-100"> 
                    {fieldLabels[key as keyof TrainingData] || key}
                  </label>
                  <input
                    type="text"
                    value={value}
                    onChange={handleChange}
                    className="w-11/12 bg-slate-100 dark:bg-slate-900 dark:text-slate-200 py-2 px-5 rounded-md"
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
        </div>

        <div className='bg-gray-50 dark:bg-slate-800 shadow-xl rounded-lg'>
          <h3 className="text-2xl font-semibold mt-6 ml-10 py-5 text-slate-900 dark:text-slate-100 ">
            Candidates
          </h3>
          <div>
            <div>
              <Tooltip
                target=".search"
                content="You can Search by Candidate ID, Name, NIC, Designation, Training Type, Zone, Region, Branch or Channel"
                position="bottom"
                className='text-white text-sm px-2 py-2 rounded mt-2 w-flex max-w-[30%] border-1'
                showDelay={200}
                hideDelay={100}
                mouseTrack={true}
            />
              <SearchBar onSearch={setSearchQuery} className="mr-8 w-1/3 ml-auto search" /> 
            </div>       
            <Table columns={candidateColumns} data={filteredCandidates} />
          </div>
        </div>

        <div className="p-6 bg-gray-50 dark:bg-gray-800 shadow-xl rounded-lg mt-10">
          <h2 className="text-2xl font-semibold mb-4 text-center dark:text-slate-300">
            Trainer Remark
          </h2>
          <textarea
            className="w-full p-2 border rounded-md bg-slate-200 dark:bg-slate-900 dark:text-slate-200 border-slate-300"
            rows={4}
            value={trainerRemark}
            onChange={handleRemarkChange}
            placeholder="Enter trainer remark here..."
          />
        </div>

        {remarkError && 
          <div className="flex items-center mt-2 text-lg text-red-600">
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
            <span className="font-semibold">{remarkError}</span>
          </div>
        }

        <div className="flex justify-end mt-5">
          <Button onClick={handleSubmit} className="mr-3">Update Training</Button>
          <Button onClick={() => navigate("/trainings")}>Cancel</Button>
        </div>  
        
        {error && <div className="text-red-600"> {error} </div>}

        {showModal && (
          <Modal
            show={showModal}
            title="Confirm Changes"
            onConfirm={handleConfirmSubmit}
            onClose={() => setShowModal(false)}
          >
            <div className="p-4">
              <h3>Do you want to save these changes?</h3>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default EditTrainings;