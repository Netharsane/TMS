//Admin - viewUser
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { viewUserbyID, updateUser, getDropdownData } from '../Services/api';
import Button from '../Components/Button';
import LoadingSpinner from '../Components/LoadingSpinner';
import Modal from '../Components/Modal';

interface User {
  UserID: string;
  UserName: string;
  FirstName: string;
  LastName: string;
  NIC: string;
  EPF: string;
  Mobile: string;
  Email: string;
  UserRole: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
}

// Define the type for dropdown items
interface DropdownItem {
  zone: string;
  region: string;
  branch: string;
  channel: string;
}

const EditUser: React.FC = () => {
  const navigate = useNavigate();
  const { UserID } = useParams<{ UserID: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const [dropdownData, setDropdownData] = useState<DropdownItem[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [channels, setChannels] = useState<string[]>([]);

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
    const fetchUserDetails = async () => {
      try {
        const response = await viewUserbyID(UserID || '');
        if (response.Status === 'Success') {
          setUser(response.userDetails);
        } else {
          setError('User not found');
        }
      } catch {
        setError('Error fetching user details');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [UserID]);

  useEffect(() => {
    if (user) {
      const filteredZones = [...new Set(dropdownData.filter(item => item.channel === user.Channel).map(item => item.zone))];
      setZones(filteredZones);

      const filteredRegions = [...new Set(dropdownData.filter(item => item.zone === user.Zone).map(item => item.region))];
      setRegions(filteredRegions);

      const filteredBranches = [...new Set(dropdownData.filter(item => item.region === user.Region).map(item => item.branch))];
      setBranches(filteredBranches);
    }
  }, [user, dropdownData]);

  const handleInputChange = (key: keyof User, value: string) => {
    if (user) {
      let updatedCandidate = { ...user, [key]: value };
      if (key === 'Channel') {
        updatedCandidate = { ...updatedCandidate, Zone: '', Region: '', Branch: '' };
      } else if (key === 'Zone') {
        updatedCandidate = { ...updatedCandidate, Region: '', Branch: '' };
      } else if (key === 'Region') {
        updatedCandidate = { ...updatedCandidate, Branch: '' };
      }
      setUser({ ...user, [key]: value });
    }
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
  
    if (!user?.UserName || !user.UserName.trim()) errors.UserName = 'User Name is required';
    if (!user?.FirstName || !user.FirstName.trim()) errors.FirstName = 'First Name is required';
    if (!user?.LastName || !user.LastName.trim()) errors.LastName = 'Last Name is required';
    if (!user?.UserRole || !user?.UserRole.trim()) errors.UserRole = 'User Role is required';

    if (!user?.NIC || !user.NIC.trim()) {
      errors.NIC = 'NIC is required.';
    } else if (user.NIC.length === 10) {
      const nicPattern = /^[0-9]{9}[VvXx]$/;
      if (!nicPattern.test(user.NIC)) {
        errors.NIC = 'Please enter correct NIC number';
      }
    } else if (user.NIC.length === 12) {
      const nicPattern = /^[0-9]{12}$/;
      if (!nicPattern.test(user.NIC)) {
        errors.NIC = 'NIC must be 12 digits long.';
      }
    } else {
      errors.NIC = 'NIC must be either 10 or 12 characters long.';
    }

    if (!user?.EPF || !user?.UserRole.trim()) errors.EPF = 'EPF is required';

    if (!user?.Mobile || !user.Mobile.trim()) {
      errors.Mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(user.Mobile)) {
      errors.Mobile = 'Invalid Mobile number (10 digits required)';
    }

    if (!user?.Email || !user.Email.trim()) {
      errors.Email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.Email)) {
      errors.Email = 'Invalid email format';
    }

    if (user?.UserRole === 'Zonal Manager') {
      if (!user?.Channel || !user.Channel.trim()) {
        errors.Channel = 'Channel is required';
      }

      if (!user?.Zone || !user.Zone.trim()) {
        errors.Zone = 'Zone is required';
      }

      if (!user?.Region || !user.Region.trim()) {
        errors.Region = 'Region is required';
      }

      if (!user?.Branch || !user.Branch.trim()) {
        errors.Branch = 'Branch is required';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveClick = () => {
    console.log('User object before validation:', user);
    if (validateForm()) {
      setIsModalOpen(true);
    }
  };

  const handleModalConfirm = async () => {
    if (user) {
      try {
        const response = await updateUser(UserID || '', user); 
        if (response.Status === 'Success') {
          console.log('User details updated successfully');
          navigate(-1);
        } else {
          console.error('Failed to update user details:', response.Status);
          setError('Failed to update user details.');
        }
      } catch (error) {
        console.error('Error during update:', error);
        setError('An error occurred while updating user details.');
      }
    }
  };
  
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div>{error}</div>;

  return (
    <div className='bg-slate-50 dark:bg-slate-800 m-10 pb-10'>
      <div className="p-4 max-w-4xl mx-auto">
        <div className="mt-8 space-y-4">  
          <div className="bg-white p-4 rounded-md shadow-md dark:bg-slate-900">
            <h1 className="text-3xl font-semibold dark:text-slate-100 mb-5 mt-5 text-center">
              Edit User
            </h1>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 ml-5 mr-3 dark:text-slate-300 ">
              {user && (
                <>
                  <div>
                    <label className="text-slate-600 dark:text-slate-200">User Name</label>
                    <input
                      type="text"
                      value={user.UserName}
                      onChange={(e) => handleInputChange('UserName', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.UserName && (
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
                        <span className="font-semibold">{formErrors.UserName}</span>
                      </div>
                    )} 
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">First Name</label>
                    <input
                      type="text"
                      value={user.FirstName}
                      onChange={(e) => handleInputChange('FirstName', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.FirstName && (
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
                        <span className="font-semibold">{formErrors.FirstName}</span>
                      </div>
                    )}                  
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">Last Name</label>
                    <input
                      type="text"
                      value={user.LastName}
                      onChange={(e) => handleInputChange('LastName', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.LastName && (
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
                        <span className="font-semibold">{formErrors.LastName}</span>
                      </div>
                    )}     
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">NIC</label>
                    <input
                      type="text"
                      value={user.NIC}
                      onChange={(e) => handleInputChange('NIC', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.NIC && (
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
                        <span className="font-semibold">{formErrors.NIC}</span>
                      </div>
                    )}     
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">EPF</label>
                    <input
                      type="text"
                      value={user.EPF}
                      onChange={(e) => handleInputChange('EPF', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.EPF && (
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
                        <span className="font-semibold">{formErrors.EPF}</span>
                      </div>
                    )}     
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">Mobile</label>
                    <input
                      type="text"
                      value={user.Mobile}
                      onChange={(e) => handleInputChange('Mobile', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.Mobile && (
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
                        <span className="font-semibold">{formErrors.Mobile}</span>
                      </div>
                    )}     
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">Email</label>
                    <input
                      type="email"
                      value={user.Email}
                      onChange={(e) => handleInputChange('Email', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    />
                    {formErrors.Email && (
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
                        <span className="font-semibold">{formErrors.Email}</span>
                      </div>
                    )}     
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-200">User Role</label>
                    <select
                      value={user.UserRole}
                      onChange={(e) => handleInputChange('UserRole', e.target.value)}
                      className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                    >
                      <option value="">Select Role</option>
                      <option value="Admin">Admin</option>
                      <option value="Trainer">Trainer</option>
                      <option value="Zonal Manager">Zonal Manager</option>
                    </select>
                    {formErrors.UserRole && (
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
                        <span className="font-semibold">{formErrors.UserRole}</span>
                      </div>
                    )}     
                  </div>

                  {/* Conditionally render Zone, Region, Branch, and Channel if UserRole is 'Zonal Manager' */}
                  {user.UserRole === 'Zonal Manager' && (
                    <>
                      <div>
                        <label className="text-slate-600 dark:text-slate-200">Channel</label>
                        <select
                          value={user.Channel}
                          onChange={(e) => handleInputChange('Channel', e.target.value)}
                          className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                        >
                          <option value="" className='font-semibold'>Select Channel</option>
                          {channels.map((channel) => (
                            <option key={channel} value={channel}>
                              {channel}
                            </option>
                          ))}
                        </select>
                        {formErrors.Channel && (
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
                            <span className="font-semibold">{formErrors.Channel}</span>
                          </div>
                        )} 
                      </div>

                      <div>
                        <label className="text-slate-600 dark:text-slate-200">Zone</label>
                        <select
                          value={user.Zone}
                          onChange={(e) => handleInputChange('Zone', e.target.value)}
                          className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                        >
                          <option value="" className='font-semibold'>Select Zone</option>
                          {zones.map((zone) => (
                            <option key={zone} value={zone}>
                              {zone}
                            </option>
                          ))}
                        </select>
                        {formErrors.Zone && (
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
                            <span className="font-semibold">{formErrors.Zone}</span>
                          </div>
                        )} 
                      </div>

                      <div>
                        <label className="text-slate-600 dark:text-slate-200">Region</label>
                        <select
                          value={user.Region}
                          onChange={(e) => handleInputChange('Region', e.target.value)}
                          className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                        >
                          <option value="" className='font-semibold'>Select Region</option>
                          {regions.map((region) => (
                            <option key={region} value={region}>
                              {region}
                            </option>
                          ))}
                        </select>
                        {formErrors.Region && (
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
                            <span className="font-semibold">{formErrors.Region}</span>
                          </div>
                        )} 
                      </div>

                      <div>
                        <label className="text-slate-600 dark:text-slate-200">Branch</label>
                        <select
                          value={user.Branch}
                          onChange={(e) => handleInputChange('Branch', e.target.value)}
                          className="block w-full p-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 dark:bg-slate-700"
                        >
                          <option value="" className='font-semibold'>Select Branch</option>
                          {branches.map((branch) => (
                            <option key={branch} value={branch}>
                              {branch}
                            </option>
                          ))}
                        </select>
                        {formErrors.Branch && (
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
                            <span className="font-semibold">{formErrors.Branch}</span>
                          </div>
                        )} 
                      </div>
                    </>
                  )}
                </>
              )}
            </form>
            <div className="flex justify-end mt-4 space-x-4">
              <Button onClick={() => navigate(-1)}>Cancel</Button>
              <Button onClick={handleSaveClick}>Save</Button>
            </div>
          </div>
        </div>
    
        {isModalOpen && (
          <Modal
            show={isModalOpen}
            onClose={handleModalClose}
            onConfirm={handleModalConfirm}
            title="Confirm Changes"
          >
            <p>Are you sure you want to save these changes?</p>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default EditUser;
