// Candidates
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Form from '../Components/Form';
import { createCandidate, getNextCandidateID, getDropdownData, getAvailableNICAndCode } from '../Services/api';
import LoadingSpinner from '../Components/LoadingSpinner';
import Modal from '../Components/Modal';

export interface DropdownOption {
  label: string;
  value: string;
  channel?: string;
  zone?: string;
  region?: string;
}

interface FormField {
  label: string;
  name: string;
  type: 'text' | 'select' | 'date' | 'radio';
  placeholder?: string;
  options?: DropdownOption[];
}

const AddCandidate = () => {
  const [formData, setFormData] = useState({
    Name: '',
    Mobile: '',
    Email: '',
    NIC: '',
    CDS1: '',
    AVO: '',
    CDS2: '',
    Designation: '',
    Code: '',
    AppointmentDate: '',
    Zone: '',
    Region: '',
    Branch: '',
    Channel: '',
    CandidateID: '',
    PreferredLanguage: '',

  });

  const [error, setError] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [existingData, setExistingData] = useState<{ NIC: string; Code: string | null }[]>([]);
  
  const [dropdownData, setDropdownData] = useState({
    channels: [] as DropdownOption[],
    zones: [] as DropdownOption[],
    regions: [] as DropdownOption[],
    branches: [] as DropdownOption[],
  });

  const [filteredZones, setFilteredZones] = useState([] as DropdownOption[]);
  const [filteredRegions, setFilteredRegions] = useState([] as DropdownOption[]);
  const [filteredBranches, setFilteredBranches] = useState([] as DropdownOption[]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [candidateIDResponse, nicCodeResponse] = await Promise.all([
          getNextCandidateID(),
          getAvailableNICAndCode()
        ]);
        
        setFormData((prevData) => ({ ...prevData, CandidateID: candidateIDResponse.CandidateID }));
        setExistingData(nicCodeResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
        setErrors((prevErrors) => [...prevErrors, 'Failed to fetch necessary data. Please try again.']);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchNextCandidateID = async () => {
      setLoading(true);
      try {
        const response = await getNextCandidateID();
        setFormData((prevData) => ({
          ...prevData,
          CandidateID: response.CandidateID,
        }));
      } catch (error) {
        console.error('Error fetching next CandidateID:', error);
        setErrors((prevErrors) => [...prevErrors, 'Failed to fetch Candidate ID. Please try again.']);
      } finally {
        setLoading(false);
      }
    };

    const fetchDropdownData = async () => {
      try {
        const data = await getDropdownData();
        const channels = Array.from(
          new Set(data.dropdownData.map((item: any) => item.channel))
        ).map((channel) => ({ value: channel as string, label: channel as string }));

        setDropdownData({
          channels,
          zones: data.dropdownData.map((item: any) => ({
            value: item.zone as string,
            label: item.zone as string,
            channel: item.channel as string,
          })),
          regions: data.dropdownData.map((item: any) => ({
            value: item.region as string,
            label: item.region as string,
            zone: item.zone as string,
          })),
          branches: data.dropdownData.map((item: any) => ({
            value: item.branch as string,
            label: item.branch as string,
            region: item.region as string,
          })),
        });
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
        setErrors((prevErrors) => [...prevErrors, 'Failed to fetch dropdown data. Please try again.']);
      }
    };

    fetchNextCandidateID();
    fetchDropdownData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    if (e.target instanceof HTMLSelectElement) {
      if (name === 'Channel') {
        handleChannelChange(value);
      } else if (name === 'Zone') {
        handleZoneChange(value);
      } else if (name === 'Region') {
        handleRegionChange(value);
      }
    }
  };

  const handleChannelChange = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      Channel: value,
      Zone: '',
      Region: '',
      Branch: '',
    }));
  
    const zones = Array.from(
      new Set(
        dropdownData.zones
          .filter((item) => item.channel === value)
          .map((item) => item.value)
      )
    ).map((zone) => ({
      value: zone,
      label: zone,
    }));
    setFilteredZones(zones);
    setFilteredRegions([]);
    setFilteredBranches([]);
  };

  const handleZoneChange = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      Zone: value,
      Region: '',
      Branch: '',
    }));
    const regions = Array.from(
      new Set(
        dropdownData.regions
          .filter((item) => item.zone === value)
          .map((item) => item.value)
      )
    ).map((region) => ({
      value: region,
      label: region,
    }));
    setFilteredRegions(regions);
    setFilteredBranches([]);
  };  

  const handleRegionChange = (value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      Region: value,
      Branch: '',
    }));  
    const branches = Array.from(
      new Set(
        dropdownData.branches
          .filter((item) => item.region === value)
          .map((item) => item.value)
      )
    ).map((branch) => ({
      value: branch,
      label: branch,
    }));
  
    setFilteredBranches(branches);
  };
  
  const validateForm = () => {
    const newErrors: any = {};
    if (!formData.Name) {
      newErrors.Name = 'Candidate Name is required.';
    }
    if (!formData.Mobile) {
      newErrors.Mobile = 'Mobile number is required.';
    } else if (!/^\d{10}$/.test(formData.Mobile)) {
      newErrors.Mobile = 'Mobile number must be 10 digits.';
    }  
    if (!formData.Email) {
      newErrors.Email = 'Email is required.';
    } else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(formData.Email)) {
      newErrors.Email = 'Please enter a valid email address.';
    }  
    if (!formData.NIC) {
      newErrors.NIC = 'NIC is required.';
    } else if (formData.NIC.length === 10) {
      // NIC must be 10 characters, first 9 digits and last character should be V, X, v, or x
      const nicPattern = /^[0-9]{9}[VvXx]$/;
      if (!nicPattern.test(formData.NIC)) {
        newErrors.NIC = 'Please enter correct NIC number';
      }
    } else if (formData.NIC.length === 12) {
      // NIC must be 12 digits
      const nicPattern = /^[0-9]{12}$/;
      if (!nicPattern.test(formData.NIC)) {
        newErrors.NIC = 'NIC must be 12 digits long.';
      }
    } else {
      newErrors.NIC = 'NIC must be either 10 or 12 characters long.';
    }  
    if (existingData.some(item => item.NIC === formData.NIC)) {
      newErrors.NIC = 'This Candidate NIC already exists.';
    }
    if (!formData.Designation) {
      newErrors.Designation ='Designation is required.';
    }  
    if (!formData.Channel) newErrors.Channel = 'Channel is required.';
    if (!formData.Zone) newErrors.Zone = 'Zone is required.';
    if (!formData.Region) newErrors.Region = 'Region is required.';
    if (!formData.Branch) newErrors.Branch = 'Branch is required.';
    if (formData.Code && existingData.some(item => item.Code === formData.Code)) {
      newErrors.Code = 'This Code is already assigned.';
    } 
    if (!formData.AVO) {
      newErrors.AVO ='AVO is required.';
    }  
    if (!formData.CDS2) {
      newErrors.CDS2 ='CDS2 is required.';
    }  
    if (!formData.CDS1) {
      newErrors.CDS1 ='CDS1 is required.';
    }  
    if (!formData.PreferredLanguage) {
      newErrors.PreferredLanguage = 'Preferred Language is required.';
    }


    setError(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validateForm()) {
      setShowModal(true); 
    }
  };

  const handleConfirmSubmit = async () => {
    try {
      await createCandidate(formData);
      // alert('The candidate has been created successfully!');
      navigate('/candidates');
    } catch (error) {
      alert('Oops! Something went wrong while creating the candidate. Please try again later.');
      console.error('Error creating candidate:', error);
      setErrors((prevErrors) => [...prevErrors, 'Failed to create candidate. Please try again.']);
    } finally {
      setShowModal(false); 
    }
  };
  

  const fields: FormField[] = [
    { label: 'Candidate Name', name: 'Name', type: 'text', placeholder: 'Enter Candidate Name' },
    { label: 'Mobile', name: 'Mobile', type: 'text', placeholder: 'Enter Mobile Number' },
    { label: 'Email', name: 'Email', type: 'text', placeholder: 'Enter Email Address' },
    { label: 'NIC', name: 'NIC', type: 'text', placeholder: 'Enter NIC Number' },
    { 
      label: 'Designation', 
      name: 'Designation', 
      type: 'radio', 
      options: [
        { label: 'Agent', value: 'Agent' },
        { label: 'Leader', value: 'Leader' },
      ],
    },
    { label: 'Channel', name: 'Channel', type: 'select', options: dropdownData.channels },
    { label: 'Zone', name: 'Zone', type: 'select', options: filteredZones },
    { label: 'Region', name: 'Region', type: 'select', options: filteredRegions },
    { label: 'Branch', name: 'Branch', type: 'select', options: filteredBranches },
    {
      label: 'CDS1',
      name: 'CDS1',
      type: 'radio',
      options: [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' },
      ],
    },
    {
      label: 'AVO',
      name: 'AVO',
      type: 'radio',
      options: [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' },
      ],
    },
    {
      label: 'CDS2',
      name: 'CDS2',
      type: 'radio',
      options: [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' },
      ],
    },
    {
      label: 'Preferred Language',
      name: 'PreferredLanguage',
      type: 'radio',
      options: [
        { label: 'English', value: 'English' },
        { label: 'Sinhala', value: 'Sinhala' },
        { label: 'Tamil', value: 'Tamil' },
      ],
    },
    { label: 'Code', name: 'Code', type: 'text', placeholder: 'Enter Code' },
    { label: 'Appointment Date', name: 'AppointmentDate', type: 'date', placeholder: 'Select Appointment Date' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className='justify-items-center'>
      {errors.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 border border-red-500 rounded-lg shadow-lg max-w-sm w-full">
            <h2 className="text-xl font-semibold text-red-600 mb-4">Errors: </h2>
            <ul className="text-sm text-gray-800 list-disc list-inside">
              {errors.map((error, index) => (
                <li key={index} className="mb-2">{error}</li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between">
            <button
              className="bg-gray-500 text-white px-4 py-2 rounded-lg"
              onClick={() => {
                setErrors([]);
              }}
            >
              Back
            </button>
            </div>
          </div>
        </div>
      )}
      <Form fields={fields} handleChange={handleChange} handleSubmit={handleSubmit} title="Add Candidate" formData={formData} errors={error} />
      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirmSubmit}
        title="Confirm Candidate Creation"
      >
        <p>Are you sure you want to create this candidate?</p>
      </Modal>
    </div>
  );
};

export default AddCandidate;
