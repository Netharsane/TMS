// Trainings
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '../Components/Tables/Table';
import SearchBar from '../Components/SearchBar';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPenToSquare, faEye, faDownload } from "@fortawesome/free-solid-svg-icons";
import Button from '../Components/Button';
import Modal from '../Components/Modal';
import { getTrainings, deleteTraining, getDropdownData  } from '../Services/api'; 
import LoadingSpinner from '../Components/LoadingSpinner'; 
import Status from '../Components/Status';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { Tooltip } from 'primereact/tooltip';

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';
export interface TrainingData {
  TrainingID: string;
  CreateDate: string;
  TrainingType: string;
  TrainingName: string;
  Description: string;
  StartDate: string;
  EndDate: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
  Format: string;
  Location: string;
  AdminInstruction: string;
  Status:string;
}

const Trainings: React.FC = () => {
  const navigate = useNavigate();
  const [filteredData, setFilteredData] = useState<TrainingData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [trainingToDelete, setTrainingToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [channel, setChannel] = useState<string>('');
  const [zone, setZone] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [branch, setBranch] = useState<string>('');
  const [dropdownData, setDropdownData] = useState<any[]>([]);
  const [filteredZones, setFilteredZones] = useState<any[]>([]);
  const [filteredRegions, setFilteredRegions] = useState<any[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(''); 
  const [allTrainings, setAllTrainings] = useState<TrainingData[]>([]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const userRole = localStorage.getItem('role') as UserRole; 

useEffect(() => {
  const fetchTrainings = async () => {
      setLoading(true);
      try {
          const data = await getTrainings();
          setFilteredData(data);
          setAllTrainings(data);
          setError(null);
      } catch (error) {
          console.error('Error fetching trainings:', error);
          setError('Failed to fetch trainings.');
      } finally {
          setLoading(false); 
      }
  };

  fetchTrainings();
}, []); 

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

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Trainings');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'trainings.xlsx');
  };

  const updateFilteredData = () => {
    let filtered = allTrainings;

    if (searchQuery) {
      filtered = filtered.filter(training =>
        (training.TrainingName?.toLowerCase().includes(searchQuery.toLowerCase()) || '') ||
      (training.Format?.toLowerCase().includes(searchQuery.toLowerCase()) || '') ||
      (training.Status?.toLowerCase().includes(searchQuery.toLowerCase()) || '') ||
      (training.TrainingID?.includes(searchQuery)) ||
      (training.TrainingType?.toLowerCase().includes(searchQuery.toLowerCase()) || '') ||
      (training.Location?.toLowerCase().includes(searchQuery.toLowerCase()) || '')
        
      );
    }

    if (startDate) {
      filtered = filtered.filter(training => new Date(training.StartDate) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(training => new Date(training.EndDate) <= new Date(endDate));
    }
  
    if (channel) {
      filtered = filtered.filter(training => training.Channel === channel);
    }
  
    if (zone) {
      filtered = filtered.filter(training => training.Zone === zone);
    }
  
    if (region) {
      filtered = filtered.filter(training => training.Region === region);
    }
  
    if (branch) {
      filtered = filtered.filter(training => training.Branch === branch);
    }
  
    console.log('Filtered Data:', filtered); 
    setFilteredData(filtered);
  };
  
  useEffect(() => {
    updateFilteredData();
  }, [searchQuery, startDate, endDate,  channel, zone, region, branch, allTrainings]);

  const handleView = (TrainingID: string) => {
    navigate(`/view_training/${TrainingID}`);
  };

  const handleEdit = (TrainingID: string) => {
    navigate(`/edit_training/${TrainingID}`);
  };

  const handleDelete = (id: string) => {
    setTrainingToDelete(id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    if (trainingToDelete) {
      try {
        await deleteTraining(trainingToDelete);
        setFilteredData((prevData) =>
          prevData.filter(training => training.TrainingID !== trainingToDelete)
        );
        setTrainingToDelete(null);
      } catch (error) {
        console.error('Error deleting training:', error);     
      }
    }
    setShowModal(false);
  };
  
  const handleCloseModal = () => {
    setShowModal(false);
    setTrainingToDelete(null);
  };

  useEffect(() => {
    loadDropdownData();
  }, []);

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
  }, [channel, zone, region, branch, allTrainings]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;


  const TrainingColumns = [
    { label: 'Training ID', field: 'TrainingID' },
    { label: 'Date', field: 'CreateDate' },
    { label: 'Type', field: 'TrainingType' },
    { label: 'Training Name', field: 'TrainingName' },
    { label: 'Start Date', field: 'StartDate' },
    { label: 'End Date', field: 'EndDate' },
    
    { label: 'Format', field: 'Format' },
    { label: 'Location', field: 'Location' },
    {
      label: 'Status',
      field: 'Status',
      cell: (row: TrainingData) => (
        <Status status={row.Status} type="training" /> 
      ),
    },
    {
      label: 'Action', 
      field: 'actions', 
      cell: (row: any) => (
        <div className="flex justify-center space-x-3">
          <div 
            className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
            onClick={() => handleView(row.TrainingID)}
          >
            <FontAwesomeIcon icon={faEye} size='sm'/>
          </div>
          {/* {userRole !== 'Zonal Manager'  && (
            <>
              <div 
                className={`bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer ${row.Status === 'Completed' || row.Status === 'Cancelled' ? 'opacity-10 cursor-not-allowed' : ''}`}
                onClick={() => row.Status !== 'Complete' && row.Status !== 'Cancelled' && handleEdit(row.TrainingID)}
              >
                <FontAwesomeIcon icon={faPenToSquare} size='sm' />
              </div>
              <div 
                className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
                onClick={() => handleDelete(row.TrainingID)}
              >
                <FontAwesomeIcon icon={faTrash} size='sm'/>
              </div>
            </>
          )} */}

            {/* if Admin also only able to view trainings and can't edit or delete */}
          {userRole !== 'Zonal Manager' && userRole !== 'Admin' && (
            <>
              <div 
                className={`bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor  ${row.Status === 'Completed'  || row.Status === 'Cancelled' ? 'opacity-10 cursor-not-allowed' : 'hover:cursor-pointer'}`}
                onClick={() => row.Status !== 'Completed' && row.Status !== 'Cancelled' && handleEdit(row.TrainingID)}
                >
                <FontAwesomeIcon icon={faPenToSquare} size='sm' />
              </div>
              <div 
                className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
                onClick={() => handleDelete(row.TrainingID)}
              >
                <FontAwesomeIcon icon={faTrash} size='sm'/>
              </div>
            </>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="p-4 dark:text-gray-300">
      <div className='flex justify-between mb-4 '>
        <div>
          <Tooltip
            target=".search"
            content="You can Search by Training Name, Format, Status, Training ID, Training Type and Location"
            position="bottom"
            className='bg-gray-800 text-white text-sm px-2 py-2 rounded mt-5 ml-5 w-flex max-w-[50%] border-1'
            showDelay={200}
            hideDelay={100}
            mouseTrack={true}
          />
          <SearchBar onSearch={setSearchQuery} className="mr-2 search" /> 
        </div>
        <div className='flex space-x-5'>
          {userRole !== 'Zonal Manager' && userRole !== 'Admin' && (
            <Button onClick={() => navigate('/create_training')} className='ml-2'> 
              Create Training
            </Button>
          )}
          <Button onClick={downloadExcel}>
            Download
            <FontAwesomeIcon icon={faDownload} className="ml-2" />
          </Button>
        </div>
      </div>

      <div className='flex flex-wrap space-x-12 mb-8'>
          <div>
            <label className='mb-1 px-2 dark:text-slate-300'>Start Date : </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-md p-2 dark:text-slate-200 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className='px-2 mb-1 dark:text-slate-300'>End Date : </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-md p-2 dark:text-slate-200 dark:bg-slate-800 "
            />
          </div>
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
          {Array.from(new Set(dropdownData.map(item => item.channel))).map((channelName, index) => (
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
          <MenuItem>
            <button
              className="block w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-gray-100 dark:text-slate-200 font-semibold hover:dark:bg-slate-700"
              onClick={() => setRegion("")} // Resets to "Select Region"
            >
              Select Region
            </button>
          </MenuItem>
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

    {error && <p className="text-red-500">{error}</p>}
            {filteredData.length > 0 ? (
                <Table columns={TrainingColumns} data={filteredData} />
            ) : (
                <p>No trainings found.</p>
            )}
      <Modal
        show={showModal}
        onClose={handleCloseModal}
        onConfirm={confirmDelete}
        title="Confirm Delete"
      >
        Are you sure you want to delete this training?
      </Modal>
    </div>
  );
};

export default Trainings;
