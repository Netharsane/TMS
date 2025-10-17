//Admin
import React, { useState, useEffect } from 'react';
import Table from '../Components/Tables/Table';
import { useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import Modal from '../Components/Modal';
import LoadingSpinner from '../Components/LoadingSpinner';
import { getUserDetailsByRole, deleteUser, getDropdownData } from '../Services/api'; // Import the deleteUser function
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import SearchBar from '../Components/SearchBar';

// Define your UserData interface
export interface UserData {
  UserID: string;
  UserName: string;
  FirstName: string;
  LastName: string;
  Email: string;
  NIC: string;
  EPF: string;
  Mobile: string;
  UserRole: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
}

const ViewUser: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredData, setFilteredData] = useState<UserData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const userRole = location.state?.role;
  const [initialData, setInitialData] = useState<UserData[]>([]);

  const [dropdownData, setDropdownData] = useState<any[]>([]);
  const [channel, setChannel] = useState<string>('');
  const [zone, setZone] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [branch, setBranch] = useState<string>('');

  const [filteredZones, setFilteredZones] = useState<any[]>([]);
  const [filteredRegions, setFilteredRegions] = useState<any[]>([]);
  const [filteredBranches, setFilteredBranches] = useState<any[]>([]);


  /// Fetch user data based on the user role
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getUserDetailsByRole({ UserRole: userRole });
        setInitialData(data.output);
        setFilteredData(data.output);
        const dropdownResponse = await getDropdownData();
        if (dropdownResponse && dropdownResponse.dropdownData) {
          setDropdownData(dropdownResponse.dropdownData);
        }
      } catch (error) {
        console.error("Error fetching user details", error);
      } finally {
        setLoading(false);
      }
    };

    if (userRole) {
      fetchData();
    }
  }, [userRole]);

  // Filter Zones based on selected Channel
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



  // Filter function based on search query, zone, region, branch, and channel
  useEffect(() => {
    let filtered = initialData;

    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.UserName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (channel) {
      filtered = filtered.filter(user => user.Channel === channel);
    }

    if (zone) {
      filtered = filtered.filter(user => user.Zone === zone);
    }

    if (region) {
      filtered = filtered.filter(user => user.Region === region);
    }

    if (branch) {
      filtered = filtered.filter(user => user.Branch === branch);
    }

    setFilteredData(filtered);
  }, [searchQuery, zone, region, branch, channel, filteredData]);

  useEffect(() => {
}, [initialData, searchQuery, channel, zone, region, branch]);

if (loading) {
    return <LoadingSpinner />;
}


  const handleManage = (user: UserData) => {
    navigate(`/edit_user/${user.UserID}`);
  };

  const handleDeleteClick = (id: string) => {
    setSelectedUserId(id);
    setShowModal(true);
  };
  
  const handleConfirmDelete = async () => {
    if (selectedUserId) {
      try {
        const response = await deleteUser({ UserID: selectedUserId });
        if (response.Status === 'Success') {
          const updatedData = initialData.filter(user => user.UserID !== selectedUserId);
          setInitialData(updatedData);
          setFilteredData(updatedData);
          setShowModal(false);
        } else {
          console.error(response.Status);
        }
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };
  

  const handleCancelDelete = () => {
    setShowModal(false);
  };

  const breakdownColumns = [
    { label: 'User ID', field: 'UserID' },
    { label: 'User Name', field: 'UserName' },
    { label: 'First Name', field: 'FirstName' },
    { label: 'Last Name', field: 'LastName' },
    { label: 'NIC', field: 'NIC' },
    { label: 'EPF', field: 'EPF' },
    { label: 'Email', field: 'Email' },
    { label: 'Mobile', field: 'Mobile' },
    // { label: 'User Role', field: 'UserRole' },
    { label: 'Action', field: 'actions', cell: (row: UserData) => (
      <div className="flex justify-center space-x-3">
        <div
          className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
          onClick={() => handleManage(row)}
        >
          <p>
            <FontAwesomeIcon icon={faPenToSquare} />
          </p>
        </div>

        <div
          className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
          onClick={() => handleDeleteClick(row.UserID)}
        >
          <p>
            <FontAwesomeIcon icon={faTrash} />
          </p>
        </div>
      </div>
    )},
  ];

  return (
    <div className="p-4 dark:text-gray-300">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <h1 className="text-2xl md:text-3xl font-semibold mb-10 text-center dark:text-slate-300 mt-4">
            {userRole} Details
          </h1>
          <div className='flex justify-between mb-6'>
            <SearchBar onSearch={setSearchQuery} className='mr-2' />
          </div>

          {userRole !== 'Trainer' && userRole !== 'Admin' && (
            <>
              <div className="flex space-x-4 mb-4">
                {/* Channel Dropdown */}
                <Menu as="div" className="relative inline-block text-left">
                  <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-400">
                    {channel || "Select Channel"}
                    <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400" />
                  </MenuButton>
                  <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900 dark:text-slate-400">
                    <MenuItem>
                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
                        onClick={() => setChannel("")}
                      >
                        Select Channel
                      </button>
                    </MenuItem>
                    {Array.from(new Set(dropdownData.map(item => item.channel))) // Remove duplicates
                      .filter(Boolean) // Remove empty values
                      .map((channelName, index) => (
                        <MenuItem key={index}>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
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
                  <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-400">
                    {zone || "Select Zone"}
                    <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400" />
                  </MenuButton>
                  <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900 dark:text-slate-400">
                    <MenuItem>
                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
                        onClick={() => setZone("")}
                      >
                        Select Zone
                      </button>
                    </MenuItem>

                    {Array.from(new Set(filteredZones.map(item => item.zone))) // Remove duplicates
                      .filter(Boolean) // Remove empty values
                      .map((zoneName, index) => (
                        <MenuItem key={index}>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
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
                  <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-400">
                    {region || "Select Region"} {/* Default "Select Region" */}
                    <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400" />
                  </MenuButton>
                  <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900 dark:text-slate-400">
                    <MenuItem>
                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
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
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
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
                  <MenuButton className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-slate-900 dark:text-slate-400">
                    {branch || "Select Branch"} 
                    <ChevronDownIcon aria-hidden="true" className="-mr-1 h-5 w-5 text-gray-400" />
                  </MenuButton>
                  <MenuItems className="absolute left z-10 mt-2 w-auto max-h-60 overflow-y-auto origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none dark:bg-slate-900 dark:text-slate-400">
                    <MenuItem>
                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
                        onClick={() => setBranch("")} 
                      >
                        Select Branch
                      </button>
                    </MenuItem>
                    {Array.from(new Set(filteredBranches.map(item => item.branch))) 
                      .filter(Boolean) 
                      .map((branchName, index) => (
                        <MenuItem key={index}>
                          <button
                            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-slate-400"
                            onClick={() => setBranch(branchName)}
                          >
                            {branchName}
                          </button>
                        </MenuItem>
                    ))}
                  </MenuItems>
                </Menu>
              </div>
            </>
          )}
            
      <Table columns={breakdownColumns} data={filteredData} />
        {showModal && (
          <Modal
            show={showModal}
            onClose={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            title="Confirm Deletion"
          >
            <p>Are you sure you want to delete this user?</p>
          </Modal>
        )}
        </>
      )}
    </div>
  );
};

export default ViewUser;
