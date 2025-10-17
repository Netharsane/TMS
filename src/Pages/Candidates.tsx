// Candidate page
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '../Components/Tables/Table';
import SearchBar from '../Components/SearchBar';
import Status from '../Components/Status';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPenToSquare, faEye,faDownload } from "@fortawesome/free-solid-svg-icons";
import Button from '../Components/Button';
import { getCandidates, deleteCandidate, getDropdownData } from '../Services/api'; 
import Modal from '../Components/Modal';
import LoadingSpinner from '../Components/LoadingSpinner';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { Tooltip } from 'primereact/tooltip';

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';
export interface CandidateData {
  CandidateID: string;
  Name: string;
  Mobile: string;
  Email: string;
  NIC: string;
  Designation?: string;
  Status: string;
  AVO: string;
  CDS2: string;
  CDS1: string;
  Code?: string;
  AppointmentDate: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
  PreferredLanguage: string;
  Points: string;
}

const CandidateColumns = [
  { label: 'ID', field: 'CandidateID' },
  { label: 'Candidate Name', field: 'Name' },
  { label: 'NIC', field: 'NIC' },
  { label: 'Mobile', field: 'Mobile' },
  { label: 'Email', field: 'Email' },
  { label: 'Designation', field: 'Designation' },
  // { label: 'Channel', field: 'Channel' },
  { label: 'Zone', field: 'Zone' },
  // { label: 'Region', field: 'Region' },
  // { label: 'Branch', field: 'Branch' },
  {label: 'Preferred Language', field: 'PreferredLanguage'},
  { label: 'Points', field: 'Points' },
  {
    label: 'Status',
    field: 'Status',
    cell: (row: CandidateData) => <Status status={row.Status} type="candidate" />,
  },
  { label: 'Action', field: 'actions', cell: (_row: any, _index: number) => (
    <div className="flex justify-center space-x-3">
      <div className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer">
        <FontAwesomeIcon icon={faEye} />
      </div>
      <div className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer">
        <FontAwesomeIcon icon={faTrash} />
      </div>
      <div className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer">
        <FontAwesomeIcon icon={faPenToSquare} />
      </div>
    </div>
  )},
];

const Candidates: React.FC = () => {
  const navigate = useNavigate();
  const [filteredData, setFilteredData] = useState<CandidateData[]>([]);
  const [allCandidates, setAllCandidates] = useState<CandidateData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<string | null>(null);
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

  const userRole = localStorage.getItem('role') as UserRole; 

  const loadCandidates = async () => {
    try {
      const response = await getCandidates();
      console.log('API response:', response); 
      if (response.Status === 'Success') {
        if (Array.isArray(response.output)) {
          setFilteredData(response.output);
          setAllCandidates(response.output);
        } else {
          setError('Invalid data structure received from the API.');
        }
      } else {
        setError('Failed to fetch candidate data');
      }
    } catch (error) {
      setError('Error fetching candidates. Please try again later.');
      console.error('Error fetching candidates:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidates');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'candidates.xlsx');
  };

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

  const updateFilteredData = () => {
    let filtered = allCandidates;
    if (searchQuery) {
      filtered = filtered.filter(candidate => 
        candidate.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.NIC.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.Designation?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        candidate.PreferredLanguage?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        candidate.Status.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (candidate.AVO && candidate.AVO.toLowerCase() === "yes" && searchQuery === "avo") ||
        (candidate.CDS2 && candidate.CDS2.toLowerCase() === "yes" && searchQuery === "cds2") ||
        (candidate.CDS1 && candidate.CDS1.toLowerCase() === "yes" && searchQuery === "cds1") 
      );
    }

    if (channel) {
      filtered = filtered.filter(candidate => candidate.Channel === channel);
    }

    if (zone) {
      filtered = filtered.filter(candidate => candidate.Zone === zone);
    }

    if (region) {
      filtered = filtered.filter(candidate => candidate.Region === region);
    }

    if (branch) {
      filtered = filtered.filter(candidate => candidate.Branch === branch);
    }

    setFilteredData(filtered);
  };

  useEffect(() => {
    updateFilteredData();
  }, [searchQuery, channel, zone, region, branch, allCandidates]);

  const handleDelete = (id: string) => {
    setShowModal(true);
    setCandidateToDelete(id);
  };

  const confirmDelete = async () => {
    if (candidateToDelete) {
      try {
        const response = await deleteCandidate(candidateToDelete);
        if (response.Status === 'Success') {
          setFilteredData(filteredData.filter((candidate) => candidate.CandidateID !== candidateToDelete));
          setAllCandidates(allCandidates.filter((candidate) => candidate.CandidateID !== candidateToDelete));
        } else {
          console.error('Failed to delete candidate');
        }
      } catch (error) {
        console.error('Error deleting candidate:', error);
      } finally {
        setShowModal(false);
        setCandidateToDelete(null);
      }
    }
  };

  useEffect(() => {
    loadCandidates();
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
  }, [channel, zone, region, branch, allCandidates]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;

  const handleView = (id: string) => {
    navigate(`/view_candidate/${id}`);
  };

  const handleEdit = (id: string) => {
    navigate(`/edit_candidate/${id}`);
  };

  const columnsWithStatus = CandidateColumns.map((column) => {
    if (column.field === 'actions') {
      return {
        ...column,
        cell: (row: any, _index: number) => (
          <div className="flex justify-center space-x-3">
            <div
              className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
              onClick={() => handleView(row.CandidateID)}
            >
              <FontAwesomeIcon icon={faEye} size='sm'/>
            </div>
            <div
              className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
              onClick={() => handleEdit(row.CandidateID)}
            >
              <FontAwesomeIcon icon={faPenToSquare} size='sm' />
            </div>
            <div 
              className="bg-CustomPurple h-6 w-6 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
              onClick={() => handleDelete(row.CandidateID)}
            >
              <FontAwesomeIcon icon={faTrash} size='sm'/>
            </div>
          </div>
        ),
      };
    }
      return column;
  });

  return (
    <div className="p-3 dark:text-slate-300">
      <div className="flex flex-col sm:flex-row justify-between mb-5 mt-1 space-y-3 sm:space-y-0">
        <div>
          <Tooltip
            target=".search"
            content="You can Search by Candidate Name, NIC, Designation and Status, Preferred Language, AVO (finished candidates), CDS2, CDS1"
            position="bottom"
            className="bg-gray-800 text-white text-sm px-2 py-2 rounded mt-5 ml-5 w-full sm:w-1/2 md:w-1/3 border"
            showDelay={200}
            hideDelay={100}
            mouseTrack={true}
          />
          <SearchBar onSearch={setSearchQuery} className="mr-2 search" /> 
        </div>
        <div className="flex flex-wrap gap-2">
          {userRole !== 'Zonal Manager' && userRole !== 'Admin' && (
            <>
              <Button onClick={() => navigate('/avo')} className="w-full sm:w-auto">
                AVO
              </Button>
              <Button onClick={() => navigate('/add_candidate')} className="w-full sm:w-auto">
                Add Candidate
              </Button>
              <Button onClick={() => navigate('/bulk_add')} className="w-full sm:w-auto">
                Bulk Add
              </Button>
            </>
          )}
          <Button onClick={downloadExcel} className='w-full sm:w-auto flex items-center justify-center'>
            Download
            <FontAwesomeIcon icon={faDownload} className="ml-2" />
          </Button>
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
        
      {error && <p className="text-red-500">{error}</p>}
        {filteredData.length > 0 ? (
          <Table columns={columnsWithStatus} data={filteredData} />
        ) : (
          <p>No candidates found.</p>
        )
      }      

      {showModal && (
        <Modal
          show={showModal} 
          onClose={() => setShowModal(false)}
          onConfirm={confirmDelete}
          title="Confirm Candidate"
        >
          Are you sure you want to delete this candidate?
        </Modal>
      )}
    </div>
  );
};

export default Candidates;
