// Reports
import React, { useState } from 'react';
import Table from '../Components/Tables/Table';
import Dropdown from '../Components/Dropdown';
import SearchBar from '../Components/SearchBar';
import Button from '../Components/Button';
import { getCandidates,fetchAllMissedTrainingCandidates,  getTrainings , fetchCandidateTrainingDetails, fetchAllFeedbackDetails, fetchUserData, getDropdownData} from '../Services/api';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { useEffect } from 'react';
import LoadingSpinner from '../Components/LoadingSpinner';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';

interface Data {
  [key: string]: any;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
}

export interface TrainingData {
  date: string;
  type: string;
  name: string;
  start_date: string;
  end_date: string;
  zone: string;
  region: string;
  branch: string;
  channel: string;
  format: string;
  confirm: string;
}


const candidateColumns = [
  { label: 'Candidate ID', field: 'CandidateID' },
  { label: 'Candidate Name', field: 'Name' },
  { label: 'NIC', field: 'NIC' },
  { label: 'Mobile', field: 'Mobile' },
  { label: 'Email', field: 'Email' },
  { label: 'CDS1', field: 'CDS1' },
  { label: 'AVO', field: 'AVO' },
  { label: 'CDS2', field: 'CDS2' },
];

const attendanceColumns = [
  { label: 'Candidate ID', field: 'CandidateID' },
  { label: 'Candidate Name', field: 'CandidateName' },
  { label: 'Training Name', field: 'TrainingName' },
  { label: 'NIC', field: 'NIC' },
  { label: 'Mobile', field: 'Mobile' },
  { label: 'Email', field: 'Email' },
  { label: 'Absent Days', field: 'MissedCount' },
];

const trainingColumns = [
  { label: 'Date', field: 'CreateDate' },
  { label: 'Type', field: 'TrainingType' },
  { label: 'Training Name', field: 'TrainingName' },
  { label: 'Start Date', field: 'StartDate' },
  { label: 'End Date', field: 'EndDate' },
  { label: 'Format', field: 'Format' },
  // { label: 'Confirm', field: 'confirm' },
];

const trainingCandidateColumn =[
  { label: 'Candidate ID', field: 'CandidateID' },
  { label: 'Candidate Name', field: 'CandidateName' },
  { label: 'Training Name', field: 'TrainingName' },
  { label: 'NIC', field: 'NIC' },
  { label: 'Mobile', field: 'Mobile' },
  { label: 'Email', field: 'Email' },
  { label: 'Status', field: 'Status' },
  { label: 'Designation', field: 'Designation' },
  // { label: 'Attendence', field: '' },
  { label: 'Marks', field: 'Marks' },
];

const feedbackColumns = [
  { label: 'Feedback Date', field: 'feedback_date' },
  { label: 'Candidate Name', field: 'candidate_name' },
  { label: 'Training Name', field: 'training_name' },
  { label: 'Trainer Feedback', field: 'trainer_feedback' },
  { label: 'Training Feedback', field: 'training_feedback' },
  { label: 'Training Usefulness Feedback', field: 'training_usefulness_feedback' },
  { label: 'Training Facilities Feedback', field: 'training_facilities_feedback' },
  { label: 'Additional Feedback', field: 'additional_feedback' },
  { label: 'Rating', field: 'rating' },
];

const userColumns = [
  { label: 'User ID', field: 'UserID' },
  { label: 'User Name', field: 'UserName' },
  { label: 'First Name', field: 'FirstName' },
  { label: 'Last Name', field: 'LastName' },
  { label: 'UserRole', field: 'UserRole' },
  { label: 'Email', field: 'Email' },
  { label: 'Mobile', field: 'Mobile' },
  { label: 'NIC', field: 'NIC' },
];

const allReportOptions = [
  {
    label: 'Candidate Report',
    value: 'candidate-report',
    subOptions: [
      { label: 'All Candidate Report', value: 'all-candidate-report' },
      { label: 'Candidates who have missed the same training thrice', value: 'candidates-missed-training-thrice' },
    ],
  },
  {
    label: 'Training Report',
    value: 'training-report',
    subOptions: [
      { label: 'Training status Report', value: 'training-status-report' },
      { label: 'Training user Report', value: 'training-user-report' },
    ],
  },
  { label: 'Feedback Report', value: 'feedback-report' },
  { label: 'User Report', value: 'user-report' },
];

// Function to convert table data to CSV format
const convertToCSV = (columns: { label: string; field: string }[], data: Data[]): string => {
  const escapeValue = (value: any) => {
    if (value === null || value === undefined) {
      return '';
    }
    const stringValue = String(value);
    // Escape values with commas, line breaks, or double quotes
    if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const header = columns.map(col => escapeValue(col.label)).join(',');
  const rows = data.map(row =>
    columns.map(col => escapeValue(row[col.field])).join(',')
  );
  return [header, ...rows].join('\n');
};

// Function to trigger CSV download
const downloadCSV = (filename: string, columns: { label: string; field: string }[], data: Data[]) => {
  const csvData = convertToCSV(columns, data);
  const blob = new Blob([csvData], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

const Reports: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState('all-candidate-report');
  const [candidates, setCandidates] = useState<Data[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [trainings, setTrainings] = useState<Data[]>([]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [details, setDetails] = useState<Data[]>([]); 
  const [attendance, setAttendance] = useState<Data[]>([]);
  const [selectedTrainingName, setSelectedTrainingName] = useState<string>('');
  const [feedbacks, setFeedbacks] = useState<Data[]>([]);
  const [userData, setUserData] = useState<Data[]>([]);
  const [filteredData, setFilteredData] = useState<Data[]>([]);
  const [filteredDataTr, setFilteredDataTr] = useState<Data[]>([]);
  const [filteredDataDe, setFilteredDataDe] = useState<Data[]>([]);
  const [filteredDataFeedback, setFilteredDataFeedback] = useState<Data[]>([]);
  const [filteredDataUser, setFilteredDataUser] = useState<Data[]>([]);
  const [filteredDataAttendance, setFilteredDataAttendance] = useState<Data[]>([]);
  const [channel, setChannel] = useState<string>('');
  const [zone, setZone] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [branch, setBranch] = useState<string>('');
  const [dropdownData, setDropdownData] = useState<any[]>([]);
  const [filteredZones, setFilteredZones] = useState<any[]>([]);
  const [filteredRegions, setFilteredRegions] = useState<any[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(''); 
  const userRole = localStorage.getItem('role') as UserRole; 
  const [errorMessage, setErrorMessage] = useState('');

  //Report Options
  const reportOptions = allReportOptions.filter((option) => {
    if (userRole === 'Trainer') {
      return option.value !== 'user-report';
    }
    if (userRole === 'Zonal Manager') {
      return option.value !== 'user-report' && option.value !== 'feedback-report';
    }
    return true; // Admin and default roles get all options
  });
  
  console.log(reportOptions); 

  //All-candidates-report
  const updateFilteredData = () => {
    let filtered = candidates;
  
    // Convert searchQuery to lowercase for case-insensitive search
    const query = searchQuery.toLowerCase();
  
    // Filter based on the search query
    if (searchQuery) {
      filtered = filtered.filter(candidate =>
        candidate.CandidateID.includes(searchQuery) ||
        candidate.Name.toLowerCase().includes(query) ||
        candidate.Email.toLowerCase().includes(query) ||
        candidate.Mobile.includes(searchQuery) ||
        candidate.NIC.toLowerCase().includes(query) ||
        (candidate.AVO && candidate.AVO.toLowerCase() === "yes" && query === "avo") ||
        (candidate.CDS2 && candidate.CDS2.toLowerCase() === "yes" && query === "cds2") ||
        (candidate.CDS1 && candidate.CDS1.toLowerCase() === "yes" && query === "cds1") 
      );
    }
  
    if (channel) {
      filtered = filtered.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filtered = filtered.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filtered = filtered.filter(data => data.Region === region);
    }
  
    if (branch) {
      filtered = filtered.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filtered); // Debugging line to check filtered data
    setFilteredData(filtered);
  };
  

  useEffect(() => {
    updateFilteredData();
  }, [searchQuery, channel, zone, region, branch, candidates]);


  //candidates-missed-training-thrice
  const updateFilteredDataAttendance = () => {
    let filteredDataAttendance = attendance;
  
    // Filter based on the search query
    if (searchQuery) {
      filteredDataAttendance = filteredDataAttendance.filter(attendance =>
        attendance.TrainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendance.CandidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendance.Email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendance.Mobile.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendance.NIC.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  
    if (channel) {
      filteredDataAttendance = filteredDataAttendance.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filteredDataAttendance = filteredDataAttendance.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filteredDataAttendance = filteredDataAttendance.filter(data => data.Region === region);
    }
  
    if (branch) {
      filteredDataAttendance = filteredDataAttendance.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filteredDataAttendance); // Debugging line to check filtered data
    setFilteredDataAttendance(filteredDataAttendance);
  };

  useEffect(() => {
    updateFilteredDataAttendance();
  }, [searchQuery, channel, zone, region, branch, attendance]);
  
  //training-status-report
  const updateFilteredDataTr = () => {
    let filteredTr = trainings;
  
    // Filter based on the search query
    if (searchQuery) {
      filteredTr = filteredTr.filter(trainings =>
        trainings.TrainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trainings.Format.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trainings.TrainingType.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  
    if (channel) {
      filteredTr = filteredTr.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filteredTr = filteredTr.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filteredTr = filteredTr.filter(data => data.Region === region);
    }
  
    if (branch) {
      filteredTr = filteredTr.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filteredTr); // Debugging line to check filtered data
    setFilteredDataTr(filteredTr);
  };

  useEffect(() => {
    updateFilteredDataTr();
  }, [searchQuery, channel, zone, region, branch, trainings]);


  //training-user-report
  const updateFilteredDataDe = () => {
    let filteredDe = details;
  
    // Filter based on the search query
    if (searchQuery) {
      filteredDe = filteredDe.filter(details =>
        details.TrainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        details.CandidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        details.Email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        details.Mobile.includes(searchQuery) ||
        details.NIC.toLowerCase().includes(searchQuery.toLowerCase()) || 
        details.Status.toLowerCase().includes(searchQuery.toLowerCase()) || 
        details.Designation.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  
    if (channel) {
      filteredDe = filteredDe.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filteredDe = filteredDe.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filteredDe = filteredDe.filter(data => data.Region === region);
    }
  
    if (branch) {
      filteredDe = filteredDe.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filteredDe); // Debugging line to check filtered data
    setFilteredDataDe(filteredDe);
  };

  useEffect(() => {
    updateFilteredDataDe();
  }, [searchQuery, channel, zone, region, branch, details]);

  //feedback-report
  const updateFilteredDataFeedback = () => {
    let filteredDataFeedback = feedbacks;
  
    // Filter based on the search query
    if (searchQuery) {
      filteredDataFeedback = filteredDataFeedback.filter(feedbacks =>
        feedbacks.candidate_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  
    if (channel) {
      filteredDataFeedback = filteredDataFeedback.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filteredDataFeedback = filteredDataFeedback.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filteredDataFeedback = filteredDataFeedback.filter(data => data.Region === region);
    }
  
    if (branch) {
      filteredDataFeedback = filteredDataFeedback.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filteredDataFeedback); // Debugging line to check filtered data
    setFilteredDataFeedback(filteredDataFeedback);
  };

  useEffect(() => {
    updateFilteredDataFeedback();
  }, [searchQuery, channel, zone, region, branch, feedbacks]);

  //User-report
  const updateFilteredDataUser = () => {
    let filteredDataUser = userData;
  
    // Filter based on the search query
    if (searchQuery) {
      filteredDataUser = filteredDataUser.filter(userData =>
        userData.UserID.includes(searchQuery)  ||// Search by CandidateID
        userData.UserName.toLowerCase().includes(searchQuery.toLowerCase()) || // Search by UserName
        userData.FirstName.toLowerCase().includes(searchQuery.toLowerCase()) || // Search by FirstName
        userData.LastName.toLowerCase().includes(searchQuery.toLowerCase()) || // Search by LastName
        userData.UserRole.toLowerCase().includes(searchQuery.toLowerCase()) || // Search by UserRole
        userData.Email.toLowerCase().includes(searchQuery.toLowerCase()) || // Search by Email
        userData.Mobile.includes(searchQuery) || // Search by Mobile
        userData.NIC.toLowerCase().includes(searchQuery.toLowerCase()) // Search by NIC
      );
    }
    
    if (channel) {
      filteredDataUser = filteredDataUser.filter(data => data.Channel === channel);
    }
  
    if (zone) {
      filteredDataUser = filteredDataUser.filter(data => data.Zone === zone);
    }
  
    if (region) {
      filteredDataUser = filteredDataUser.filter(data => data.Region === region);
    }
  
    if (branch) {
      filteredDataUser = filteredDataUser.filter(data => data.Branch === branch);
    }
  
    console.log('Filtered Data:', filteredDataUser); // Debugging line to check filtered data
    setFilteredDataUser(filteredDataUser);
  };

  useEffect(() => {
    updateFilteredDataUser();
  }, [searchQuery, channel, zone, region, branch, userData]);

  const loadDropdownData = async () => {
    try {
      const response = await getDropdownData();
      if (response && response.dropdownData) {
        setDropdownData(response.dropdownData);
      }
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  useEffect(() => {
    loadDropdownData();
  }, []);

  useEffect(() => {
    if (channel) {
      const zones = dropdownData.filter(item => item.channel === channel);
      setFilteredZones(zones);
      setZone(''); // Reset zone filter when channel changes
      setRegion(''); // Reset region filter when channel changes
      setBranch(''); // Reset branch filter when channel changes
    } else {
      setFilteredZones([]);
    }
  }, [channel, dropdownData]);

  useEffect(() => {
    if (zone) {
      const regions = dropdownData.filter(item => item.zone === zone);
      setFilteredRegions(regions);
      setRegion(''); // Reset region filter when zone changes
      setBranch(''); // Reset branch filter when zone changes
    } else {
      setFilteredRegions([]);
    }
  }, [zone, dropdownData]);

  useEffect(() => {
    if (region) {
      const branches = dropdownData.filter(item => item.region === region);
      setFilteredBranches(branches);
      setBranch(''); // Reset branch filter when region changes
    } else {
      setFilteredBranches([]);
    }
  }, [region, dropdownData]);


  useEffect(() => {
    const fetchCandidates = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getCandidates();
        if (response.Status === 'Success') {
          setCandidates(response.output);
        } else {
          throw new Error('Failed to fetch candidates');
        }
      } catch (error) {
        console.error('Error fetching candidates:', error);
        setError('Could not load candidates. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  //fetchAllMissedTrainingCandidates
  useEffect(() => {
    const fetchAttendanceDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAllMissedTrainingCandidates();
        if (result.Status === "Success") {
          setAttendance(result.missedCandidates); // Set the attendance state with missedCandidates array
        } else {
          throw new Error(result.Status);
        }
      } catch (error) {
        console.error('Error fetching attendance details:', error);
        setError("Failed to fetch attendance details.");
      } finally {
        setLoading(false);
      }
    };
  
    if (selectedReport === 'candidates-missed-training-thrice') {
      fetchAttendanceDetails();
    }
  }, [selectedReport]);
  


  // Fetch trainings
  useEffect(() => {
    const fetchTrainings = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getTrainings();
        if (Array.isArray(response) && response.length > 0) {
          setTrainings(response);
        } else {
          throw new Error('Failed to fetch trainings: No data received');
        }
      } catch (error) {
        setError('Could not load trainings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchTrainings();
  }, []);

  // fetch Candidate Training Details
  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      try {
        const result = await fetchCandidateTrainingDetails();
        setDetails(result.output || []);
      } catch (error) {
        setError("Failed to fetch candidate training details.");
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);

  //fetch All Feedback Details
  useEffect(() => {
    const fetchFeedbackDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAllFeedbackDetails();
        if (result.status === "Success") {
          setFeedbacks(result.feedbacks); // Ensure you're using the correct response structure
        } else {
          throw new Error(result.status);
        }
      } catch (error) {
        console.error('Error fetching feedback details:', error);
        setError("Failed to fetch feedback details.");
      } finally {
        setLoading(false);
      }
    };

    if (selectedReport === 'feedback-report') {
      fetchFeedbackDetails();
    }
  }, [selectedReport]);

//fetch User Data
  useEffect(() => {
    const fetchUserDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchUserData();
        console.log("User API response:", result); // To check the structure
        if (result?.Status === "Success" && Array.isArray(result.output)) {
          setUserData(result.output); // Set the user data from the 'output' key
        } else {
          throw new Error(`Unexpected response format: ${JSON.stringify(result)}`);
        }
      } catch (error: any) {
        console.error("Error fetching user details:", error.message || error);
        setError(`Failed to fetch user details: ${error.message || "Unknown error"}`);
      } finally {
        setLoading(false);
      }
    };
    
    if (selectedReport === 'user-report') {
      fetchUserDetails();
    }
  }, [selectedReport]);

  const filterTrainingsByDate = (data: Data[]) => {
    if (!startDate && !endDate) return data;

    return data.filter((training) => {
      const trainingStartDate = new Date(training.StartDate);
      const trainingEndDate = new Date(training.EndDate);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      return (!start || trainingStartDate >= start) && (!end || trainingEndDate <= end);
    });
  };

  const handleReportChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedReport(e.target.value);
  }; 

let columns: { label: string; field: string; }[] = [];
let data: Data[] = [];

switch (selectedReport) {
  case 'all-candidate-report':
    columns = candidateColumns;
    data = candidates;
    break;
  case 'candidates-missed-training-thrice':
    columns = attendanceColumns;
    data = attendance;
    break;
  case 'training-status-report':
    columns = trainingColumns;
    data = filterTrainingsByDate(filteredDataTr); // Ensure this uses the filtered data
    break;
  case 'training-user-report':
    columns = trainingCandidateColumn;
    data = selectedTrainingName
      ? filteredDataDe.filter(filteredDataDe => filteredDataDe.TrainingName === selectedTrainingName)
      : filteredDataDe; // Display all details if no training name is selected
    break;
    case 'feedback-report':
      columns = feedbackColumns; // Set the columns for feedback
      data = feedbacks; // Use the fetched feedback data
      break;
  case 'user-report':
    columns = userColumns;
    data = userData;
    break;
  default:
    break;
}

// Get unique training names to avoid duplicate dropdown keys
const uniqueTrainings = Array.from(
  new Map(trainings.map((item) => [item.TrainingName, item])).values()
);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="container mx-auto p-4 dark:text-slate-300 ">
      {loading && <p>Loading ...</p>}
      {error && <p className="text-red-500">{error}</p>} 
      <div className='flex flex-wrap items-center space-x-2 lg:space-x-14'>
        <div className="w-full lg:w-auto">
          <SearchBar 
            onSearch={setSearchQuery} 
            className='ml-2 lg:ml-0 w-[250px] lg:min-w-full'
          />
        </div>

        <div className='w-[250px] dark:text-slate-300 mt-3 lg:mt-0'>
          <Dropdown
            name=""
            value={selectedReport}
            options={reportOptions}
            onChange={handleReportChange}
            className='w-full border border-CustomYellow focus:ring-CustomYellow focus:outline-CustomYellow rounded-md'
          />
        </div>

        <div className='flex ml-auto mt-3 lg:mt-1 mb-4 justify-end w-full'>
                <Button  
                  onClick={() => {
                  console.log('Download icon clicked');
                  downloadCSV(`${selectedReport}.csv`, columns, data);  // Trigger CSV download
                  }} 
                >
                  Download
                  <FontAwesomeIcon icon={faDownload} className="ml-2" />
                </Button>
            </div>
      </div>

      {selectedReport === 'training-user-report' && (
        <Dropdown
          name="Training Name"
          value={selectedTrainingName}
          options={uniqueTrainings.map((training, index) => ({
            label: training.TrainingName,
            value: training.TrainingName,
            key: `${training.TrainingName}_${index}`, // Add unique key
          }))}
          onChange={(e) => setSelectedTrainingName(e.target.value)}
          className="lg:w-1/5 w-3/5 border border-CustomYellow focus:ring-CustomYellow focus:outline-CustomYellow rounded-md bg-white text-gray-700 hover:shadow-lg transition duration-300"
        />
      )}
      
      {/* Start and End Date Inputs */}
      {selectedReport === 'training-status-report' && (
        <div className='mb-4 flex flex-col space-y-4'>
        <div className='flex space-x-8'>
          <div>
            <label className='block mb-1 px-2 dark:text-slate-300'>Start Date</label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => {
                const newStartDate = e.target.value;
                setStartDate(newStartDate);

                // Clear error message if dates are valid
                if (endDate && new Date(newStartDate) > new Date(endDate)) {
                  setErrorMessage('Start Date cannot be later than End Date.');
                  setEndDate('');
                } else {
                  setErrorMessage('');
                }
              }}
              className="border rounded-md p-2 dark:text-slate-400 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className='block px-2 mb-1'>End Date</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => {
                const newEndDate = e.target.value;
                if (new Date(newEndDate) >= new Date(startDate)) {
                  setEndDate(newEndDate);
                  setErrorMessage(''); // Clear error message if valid
                } else {
                  setErrorMessage('End Date cannot be earlier than Start Date!');
                }
              }}
              className="border rounded-md p-2 dark:text-slate-400 dark:bg-slate-800"
            />
          </div>
        </div>

        {/* Custom Error Message */}
        {errorMessage && (
          <div className="flex items-center mt-1 ml-5 text-sm text-red-600">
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
            <span className="font-semibold">{errorMessage}</span>
          </div>
          )}
        </div>
      )}

    <div className="flex space-x-4 mb-4">
      {/* Channel Dropdown */}
      <Menu as="div" className="relative inline-block text-left">
        <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-950 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-200">
          {channel || "Select Channel"} {/* Default "Select Channel" */}
          <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400 dark:text-gray-300" />
        </MenuButton>
        <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900">
        <MenuItem>
          <button
            className="block w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-gray-100 dark:text-slate-200 font-semibold hover:dark:bg-slate-700"
            onClick={() => setChannel("")} // Sets it back to default "Select Channel"
          >
            Select Channel
          </button>
        </MenuItem>
        {Array.from(new Set(dropdownData.map(item => item.channel))) // Remove duplicates
          .filter(Boolean) // Remove empty values
          .map((channelName, index) => (
            <MenuItem key={index}>
              <button
                className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-slate-400"
                onClick={() => setChannel(channelName)}
              >
                {channelName}
              </button>
            </MenuItem>
        ))}
      </MenuItems>
    </Menu>

      {/* Zone Dropdown */}
      <Menu as="div" className="relative inline-block text-left">
        <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-950 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-200">
          {zone || "Select Zone"} {/* Default "Select Zone" */}
          <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400 dark:text-gray-300" />
        </MenuButton>
        <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900">
          {/* "Select Zone" option */}
          <MenuItem>
            <button
              className="block w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-gray-100 dark:text-slate-200 font-semibold hover:dark:bg-slate-700"
              onClick={() => setZone("")} // Resets to "Select Zone"
            >
              Select Zone
            </button>
          </MenuItem>
          {/* Dynamically rendered zone options */}
          {Array.from(new Set(filteredZones.map(item => item.zone))) // Remove duplicates
            .filter(Boolean) // Remove empty values
            .map((zoneName, index) => (
              <MenuItem key={index}>
                <button
                  className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-slate-400"
                  onClick={() => setZone(zoneName)}
                >
                  {zoneName}
                </button>
              </MenuItem>
          ))}
          </MenuItems>
        </Menu>

      {/* Region Dropdown */}
      <Menu as="div" className="relative inline-block text-left">
        <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-950 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-200">
          {region || "Select Region"} {/* Default "Select Region" */}
          <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400 dark:text-gray-300" />
        </MenuButton>
        <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900">
          {/* "Select Region" option */}
          <MenuItem>
            <button
              className="block w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-gray-100 dark:text-slate-200 font-semibold hover:dark:bg-slate-700"
              onClick={() => setRegion("")} // Resets to "Select Region"
            >
              Select Region
            </button>
          </MenuItem>
          {/* Dynamically rendered zone options */}
          {Array.from(new Set(filteredRegions.map(item => item.region))) 
            .filter(Boolean) 
            .map((regionName, index) => (
              <MenuItem key={index}>
                <button
                  className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-slate-400"
                  onClick={() => setRegion(regionName)}
                >
                  {regionName}
                </button>
              </MenuItem>
          ))}
        </MenuItems>
      </Menu>

      {/* Branch Dropdown */}
      <Menu as="div" className="relative inline-block text-left">
        <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-950 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-200">
          {branch || "Select Branch"} {/* Default "Select Branch" */}
          <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400 dark:text-gray-300" />
        </MenuButton>
        <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900">
          {/* "Select Channel" option */}
          <MenuItem>
            <button
              className="block w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-gray-100 dark:text-slate-200 font-semibold hover:dark:bg-slate-700"
              onClick={() => setBranch("")} // Resets to "Select Branch"
            >
              Select Branch
            </button>
          </MenuItem>
          {/* Dynamically rendered branch options */}
          {Array.from(new Set(filteredBranches.map(item => item.branch))) 
            .filter(Boolean) 
            .map((branchName, index) => (
              <MenuItem key={index}>
                <button
                  className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-slate-400"
                  onClick={() => setBranch(branchName)}
                >
                  {branchName}
                </button>
              </MenuItem>
          ))}
        </MenuItems>
      </Menu>
    </div>


    
      {selectedReport === 'all-candidate-report' && (
        <Table columns={columns} data={filteredData} />
      )}

      {selectedReport === 'training-status-report' && (
        <Table columns={columns} data={data} />
      )}

      {selectedReport === 'training-user-report' && (
        <Table columns={columns} data={data} />
      )}

      {selectedReport === 'feedback-report' && (
        <Table columns={columns} data={filteredDataFeedback} />
      )}

      {selectedReport === 'user-report' && (
        <Table columns={columns} data={filteredDataUser} />
      )}

      {selectedReport === 'candidates-missed-training-thrice' && (
        <Table columns={columns} data={filteredDataAttendance} />
      )}

    </div>
  );
};
export default Reports;

