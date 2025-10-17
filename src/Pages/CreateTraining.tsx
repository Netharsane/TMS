// Trainings
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Form from '../Components/Form';
import { getCandidates, createTrainingWithCandidates, getDropdownData,getNextCandidateID} from "../Services/api";
import LoadingSpinner from '../Components/LoadingSpinner';
import Button from '../Components/Button';
import Table from '../Components/Tables/Table';
import SearchBar from '../Components/SearchBar';
import Tooltip from '@mui/material/Tooltip';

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
  type: 'text' | 'select' | 'date' | 'textarea' | 'radio';
  placeholder?: string;
  options?: DropdownOption[];
  disabled?: boolean;
  tooltipMessage?: string;
}

interface CreateTrainingProps {
  trainerId: string;
}

const CreateTraining: React.FC<CreateTrainingProps> = ({ trainerId }) => {
  const [formData, setFormData] = useState({
    status: '',
    CreateDate: new Date().toISOString().split('T')[0],
    StartDate: null,
    EndDate: null,
    Zone: '',
    Region: '',
    Format: '',
    Location: '',
    TrainingType: '',
    TrainingName: '',
    Branch: '',
    Channel: '',
    TrainerID: trainerId, 
    TrainingDescription: '',
    AdminInstruction: '',
  });

  const [errors, setErrors] = useState({
    TrainingName: '',
    CreateDate: '',
    StartDate: '',
    EndDate: '',
    TrainingType: '',
    Format: '',
    Location: '',
    Channel: '',
    Zone: '',
    Region: '',
    Branch: '',
  });

  const location = useLocation();
  const assessmentId = location.state?.AssessmentID || null;
  const [showCandidates, setShowCandidates] = useState(false);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const isAllSelected = selectedCandidates.length === candidates.length && candidates.length > 0;
  const isIndeterminate = selectedCandidates.length > 0 && selectedCandidates.length < candidates.length;
  const [showPopup, setShowPopup] = useState(false);

  const [dropdownData, setDropdownData] = useState({
    channels: [] as DropdownOption[],
    zones: [] as DropdownOption[],
    regions: [] as DropdownOption[],
    branches: [] as DropdownOption[],
  });

  const trainingTypeOptions: DropdownOption[] = [
    { label: "CDS1", value: "CDS1" },
    { label: "AVO", value: "AVO" },
    { label: "CDS2", value: "CDS2" },
  ];
  
  const trainingFormatOptions: DropdownOption[] = [
    { label: "Online", value: "Online" },
    { label: "Physical", value: "Physical" },
  ];

  const validateForm = () => {
    const newErrors: any = {};
    const trainingNameRegex = /^[a-zA-Z0-9\s]+$/;

    if (!formData.TrainingName) {
      newErrors.TrainingName = 'Training name is required.';
    } else if (!trainingNameRegex.test(formData.TrainingName)) {
      newErrors.TrainingName = 'Training name contains invalid characters. Only letters, numbers, and spaces are allowed.';
    }
    if (!formData.CreateDate) newErrors.CreateDate = 'Create Date is required.';
    if (!formData.StartDate) newErrors.StartDate = 'Start Date is required.';
    if (!formData.EndDate) newErrors.EndDate = 'End Date is required.';
    if (!formData.TrainingType) newErrors.TrainingType = 'Training Type is required.';
    if (!formData.Format) newErrors.Format = 'Format is required.';
    if (!formData.Location) newErrors.Location = 'Location is required.';
    if (!formData.Channel) newErrors.Channel = 'Channel is required.';
    if (!formData.Zone) newErrors.Zone = 'Zone is required.';
    if (!formData.Region) newErrors.Region = 'Region is required.';
    if (!formData.Branch) newErrors.Branch = 'Branch is required.';
    if (formData.StartDate && formData.EndDate && new Date(formData.StartDate) > new Date(formData.EndDate)) {
      newErrors.EndDate = 'End date cannot be earlier than start date.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const [filteredZones, setFilteredZones] = useState([] as DropdownOption[]);
  const [filteredRegions, setFilteredRegions] = useState([] as DropdownOption[]);
  const [filteredBranches, setFilteredBranches] = useState([] as DropdownOption[]);

  const navigate = useNavigate();

  useEffect(() => {
    const storedData = localStorage.getItem('createTrainingFormData');
    if (storedData) {
      setFormData(JSON.parse(storedData));
    }
    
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
        setError('Failed to fetch Candidate ID. Please try again.');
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
        setError('Failed to fetch dropdown data. Please try again.');
      }
    };

    fetchNextCandidateID();
    fetchDropdownData();

    // Reset form data when the page is refreshed
    window.addEventListener('beforeunload', () => {
      localStorage.removeItem('createTrainingFormData');
    });

    return () => {
      window.removeEventListener('beforeunload', () => {
        localStorage.removeItem('createTrainingFormData');
      });
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => {
      const updatedData = { ...prevData, [name]: value };
      localStorage.setItem('createTrainingFormData', JSON.stringify(updatedData));
      return updatedData;
    });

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

  const fetchCandidates = async () => {
    try {
      const response = await getCandidates();
      setCandidates(response.output || []);
      setShowCandidates(true);
    } catch (error) {
      console.error("Error fetching candidates:", error);
      setError('Failed to fetch candidates.');
    } finally {
      setLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(candidate => {
  // Filter based on TrainingType selection
  if (formData.TrainingType === 'CDS1' && candidate.CDS1?.toLowerCase() !== 'no') {
    return false;
  }
  if (formData.TrainingType === 'CDS2' && candidate.CDS2?.toLowerCase() !== 'no') {
    return false;
  }
  if (formData.TrainingType === 'AVO' && candidate.AVO?.toLowerCase() !== 'no') {
    return false;
  }

  // Apply search query filter
  const queryLower = searchQuery.toLowerCase();
  return (
    candidate.Name.toLowerCase().includes(queryLower) || 
    candidate.CandidateID.toString().includes(queryLower) ||
    candidate.NIC.toString().includes(queryLower) ||
    candidate.Designation.toLowerCase().includes(queryLower) ||
    candidate.PreferredLanguage.toLowerCase().includes(queryLower) ||
    candidate.Channel.toLowerCase().includes(queryLower) ||
    candidate.Zone.toLowerCase().includes(queryLower) ||
    candidate.Region.toLowerCase().includes(queryLower) ||
    candidate.Branch.toLowerCase().includes(queryLower)
  );
});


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

  const handleCreateTraining = async () => {
    if (!validateForm()) {
      return; 
    }
    if (selectedCandidates.length === 0) {
      alert('Please select at least one candidate.');
      return;
    }
    try {
      const requestData = {
        ...formData,
        TrainerID: trainerId,
        AID: assessmentId, 
      };
  
      const response = await createTrainingWithCandidates(requestData, selectedCandidates);
      if (response && response.Status === "Success") {
        console.log('Training Scheduled successfully:', response);
        setShowPopup(true);
        localStorage.removeItem('createTrainingFormData');
        // navigate("/trainings");
      }else {
        setError(`Failed to create training: ${response.Status}`);
        console.error("Training creation or candidate attachment failed:", response);
      }
    }catch (error: unknown) {
      console.error("Unexpected error:", error);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  const handleCandidateSelection = (candidateId: string) => {
    setSelectedCandidates((prevSelectedCandidates) => {
      if (prevSelectedCandidates.includes(candidateId)) {
        return prevSelectedCandidates.filter((id) => id !== candidateId);
      }
      return [...prevSelectedCandidates, candidateId];
    });
  };
  useEffect(() => {
  setSelectedCandidates([]);
}, [formData.TrainingType]);


  const handleSelectAllCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allCandidateIds = filteredCandidates.map((c) => c.CandidateID);
      setSelectedCandidates(allCandidateIds);
    } else {
      setSelectedCandidates([]);
    }
  };
  
  const candidateColumns = [
    { label: (
      <input
        type="checkbox"
        checked={isAllSelected}
        ref={(input) => {
          if (input) input.indeterminate = isIndeterminate;
        }}
        onChange={handleSelectAllCheckbox}
      /> 
    ), 
     field: 'select', cell: (row: any) => (
      <input
        type="checkbox"
        onChange={() => handleCandidateSelection(row.CandidateID)}
        checked={selectedCandidates.includes(row.CandidateID)}
      />
    )},
    { label: 'ID', field: 'CandidateID' },
    { label: 'Candidate Name', field: 'Name' },
    { label: 'NIC', field: 'NIC' },
    { label: 'Mobile', field: 'Mobile' },
    { label: 'Email', field: 'Email' },
    { label: 'Designation', field: 'Designation' },
    { label: 'Channel', field: 'Channel' },
    { label: 'Zone', field: 'Zone' },
    { label: 'Region', field: 'Region' },
    { label: 'Branch', field: 'Branch' },
    { label: 'Status', field: 'Status' },
    { label: 'CDS1', field: 'CDS1' },
    { label: 'AVO', field: 'AVO' },
    { label: 'CDS2', field: 'CDS2' },
    { label: 'Code', field: 'Code' },
    { label: 'Appointment Date', field: 'AppointmentDate' },
    { label: 'Preferred Language', field: 'PreferredLanguage' },
  ];

  const fields: FormField[] = [
    { label: "Training Name", name: "TrainingName", type: "text", placeholder: "Enter training name" },
    { label: "Create Date", name: "CreateDate", type: "date" },
    { label: "Start Date", name: "StartDate", type: "date" },
    { label: "End Date", name: "EndDate", type: "date" },
    { label: "Description", name: "TrainingDescription", type: "textarea", placeholder: "Enter description" },
    { label: "Admin Instructions", name: "AdminInstruction", type: "textarea", placeholder: "Enter admin instructions" },
    { label: "Training Type", name: "TrainingType", type: "radio", options: trainingTypeOptions },
    { label: "Format", name: "Format", type: "radio", options: trainingFormatOptions },
    { label: "Location/ Link", name: "Location", type: "text", placeholder: "Enter location/link" },
    { label: 'Channel', name: 'Channel', type: 'select', options: dropdownData.channels, disabled: !assessmentId, tooltipMessage: 'You must create an assessment before selecting Channel',},
    { label: 'Zone', name: 'Zone', type: 'select', options: filteredZones, disabled: !assessmentId, tooltipMessage: 'You must create an assessment before selecting Channel',},
    { label: 'Region', name: 'Region', type: 'select', options: filteredRegions, disabled: !assessmentId, tooltipMessage: 'You must create an assessment before selecting Channel',},
    { label: 'Branch', name: 'Branch', type: 'select', options: filteredBranches, disabled: !assessmentId, tooltipMessage: 'You must create an assessment before selecting Channel',},        
  ];

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className='justify-items-center'>
      {error && <div className="error">{error}</div>}
      <Form fields={fields} handleChange={handleChange} handleSubmit={handleCreateTraining} title="Create Training" formData={formData}  showSubmitButton={false} errors={errors} >
        <div className="mt-3 flex justify-between">
          <Button  
            onClick={() => navigate("/assessment")}  
            className="mx-11"
          > 
            Create Assessment
          </Button>        
        </div>
        
        <div className="mt-3 flex justify-between">
  <Tooltip title="You have to assign assessment before scheduling training" arrow>
    <span className={assessmentId ? '' : 'cursor-not-allowed'}>
      <Button
  onClick={assessmentId && formData.TrainingType ? fetchCandidates : undefined}
  disabled={!assessmentId || !formData.TrainingType}
  className={`btn-primary mx-11 ${(!assessmentId || !formData.TrainingType) ? 'opacity-50' : ''}`}
>
  Show Candidates
</Button>

    </span>
  </Tooltip>
</div>

        { showCandidates && (
          <div>
            <div className="flex justify-end mt-5">
              <Tooltip title="You can search by Candidate ID, Name, NIC, Designation, Channel, Zone, Region, Branch and Training Type" arrow>
                <span> 
                  <SearchBar onSearch={setSearchQuery} className="mr-8 mt-2 ml-auto" />
                </span>
              </Tooltip>
            </div>
            {/* Table for displaying candidates */}
            <Table
              columns={candidateColumns}
              data={filteredCandidates} 
            />
          </div>
        )}
       <div className="flex justify-end mt-5">
          <Tooltip title="You have to assign assessment before scheduling training" arrow>
            <span> 
              <Button 
                onClick={handleCreateTraining}
                disabled={!assessmentId}
                className={`btn-primary ${!assessmentId ? 'opacity-50 cursor-not-allowed mr-3 mb-5' : 'mr-3 mb-5'}`}
              >
                Schedule Training
              </Button>
            </span>
          </Tooltip>
          
        </div>
      </Form>
      
      {/* Success Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-green-600">Success</h3>
            <p>Training created successfully!</p>
            <div className="flex justify-end mt-4">
              <Button 
                onClick={() => {
                  setShowPopup(false);
                  navigate("/trainings");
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

export default CreateTraining;