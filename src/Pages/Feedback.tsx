// Feedback
import React, { useEffect, useState } from 'react';
import Table from '../Components/Tables/Table'; 
import SearchBar from '../Components/SearchBar';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from "@fortawesome/free-solid-svg-icons";
import { getFeedbacks, getDropdownData } from '../Services/api';
import LoadingSpinner from '../Components/LoadingSpinner';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { Tooltip } from '@mui/material';

interface Data {
    [key: string]: any;
}
type UserRole = 'Admin' | 'Trainer' | '';

const Feedback: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [initialData, setInitialData] = useState<Data[]>([]);
  const [filteredData, setFilteredData] = useState<Data[]>([]);
  const [loading, setLoading] = useState(true);
  const userRole = localStorage.getItem('role') as UserRole; 
  const [error, setError] = useState<string | null>(null);
    
  const [dropdownData, setDropdownData] = useState<any[]>([]);
  const [channel, setChannel] = useState<string>('');
  const [zone, setZone] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [branch, setBranch] = useState<string>('');

  const [filteredZones, setFilteredZones] = useState<any[]>([]);
  const [filteredRegions, setFilteredRegions] = useState<any[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<any[]>([]);

  const handleView = (trainingId: string) => {
    navigate(`/view_feedback/${trainingId}`);
  };

  const feedbackColumns = [
    { label: 'Training Name', field: 'trainingName' },
    // { label: 'Trainer Name', field: 'trainerName' },
    ...(userRole === 'Admin' ? [{ label: 'Trainer Name', field: 'trainerName' }] : []),
    { label: 'Type', field: 'trainingType' },
    { label: 'Format', field: 'format' },
    { label: 'Attendees', field: 'attendess' },
    { label: 'Feedback Response Rate (%)', field: 'feedbackResponceRate', cell: (row: any) => `${row.feedbackResponceRate}%` },
    { label: 'Training Rating', field: 'trainingRating' },
    { label: 'Trainer Rating', field: 'trainerRating' },
    { label: 'Average Assessment Marks', field: 'AVERAGEASSESSMENTMARKS' },
    { 
      label: 'Action', 
      field: 'actions', 
      cell: (row: any) => (
        <div className="flex justify-center">
          <div className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
            onClick={() => handleView(row.trainingId)}
          >
            <FontAwesomeIcon icon={faEye} />
          </div>
        </div>
      )
    },        
  ];

  // Fetch feedbacks and dropdown data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const feedbacks = await getFeedbacks();
        setInitialData(feedbacks);
        setFilteredData(feedbacks);
        const dropdownResponse = await getDropdownData();
        if (dropdownResponse && dropdownResponse.dropdownData) {
          setDropdownData(dropdownResponse.dropdownData);
        }
        setError(null);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to fetch data.');
      } finally {
        setLoading(false);
      }
    };
      fetchData();
  }, []);

  // Filter Zones based on selected Channel
  useEffect(() => {
    if (channel) {
      const zones = dropdownData.filter(item => item.channel === channel);
      setFilteredZones(zones);
      setZone('');
      setRegion(''); 
      setBranch(''); 
    } else {
      setFilteredZones([]);
    }
  }, [channel, dropdownData]);
  
  useEffect(() => {
    if (zone) {
      const regions = dropdownData.filter(item => item.zone === zone);
      setFilteredRegions(regions);
      setRegion(''); 
      setBranch(''); 
    } else {
      setFilteredRegions([]);
    }
  }, [zone, dropdownData]);
  
  useEffect(() => {
    if (region) {
      const branches = dropdownData.filter(item => item.region === region);
      setFilteredBranches(branches);
      setBranch(''); 
    } else {
      setFilteredBranches([]);
    }
  }, [region, dropdownData]);

  useEffect(() => {
    updateFilteredData();
  }, [channel, zone, region, branch, initialData]);

  // Update filtered data based on search query, channel, zone, region, branch
  const updateFilteredData = () => {
    let filtered = initialData; // Use initialData directly

    if (searchQuery) {
      filtered = filtered.filter(feedback =>
        feedback.trainerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.trainingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.trainingType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.format.toLowerCase().includes(searchQuery.toLowerCase())
      );
    } 

    if (channel) {
      filtered = filtered.filter(feedback => feedback.channel === channel);
    }

    if (zone) {
      filtered = filtered.filter(feedback => feedback.zone === zone);
    }

    if (region) {
      filtered = filtered.filter(feedback => feedback.region === region);
    }

    if (branch) {
      filtered = filtered.filter(feedback => feedback.branch === branch);
    }

    setFilteredData(filtered); // Update filteredData state
  };

  // Apply filtering whenever relevant state changes
  useEffect(() => {
    updateFilteredData();
  }, [initialData, searchQuery, channel, zone, region, branch]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-4 dark:text-gray-300">
      <div className='flex justify-between mb-10'>
        <Tooltip title="You can search by Training Name, Trainer Name, Training Type and Format" arrow>
          <span> 
            <SearchBar onSearch={setSearchQuery} className="mr-8 mt-2 ml-auto" />
          </span>
        </Tooltip>
      </div>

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
            {/* Dynamically rendered channel options */}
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

      {/* Display feedback table */}
      {error && 
        <p className="text-red-500">
          {error}
        </p>
      }
      {filteredData.length > 0 ? (
        <Table columns={feedbackColumns} data={filteredData} />
      ) : (
        <p>No feedbacks found.</p>
      )}
    </div>
  );
};

export default Feedback;
