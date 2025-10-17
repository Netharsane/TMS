// Profile
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import User from '../assets/Img/user.png';
import Button from '../Components/Button';
import Modal from '../Components/Modal';
import { getProfile, updateProfile, changePassword, getDropdownData } from '../Services/api';
import { FaEye, FaEyeSlash } from "react-icons/fa"; 

interface ProfileData {
  profileImage: string;
  UserName: string;
  Email: string;
  Mobile: string;
  NIC: string;
  Zone: string;
  Region: string;
  Branch: string;
  Channel: string;
}

interface DropdownItem {
  channel: string;
  zone: string;
  region: string;
  branch: string;
}

interface Passwords {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';

const Profile: React.FC = () => {
  const [profileData, setProfileData] = useState<ProfileData>({
    profileImage: User,
    UserName: '',
    Email: '',
    Mobile: '',
    NIC: '',
    Zone: '',
    Region: '',
    Branch: '',
    Channel: '',
  });

  const [passwords, setPasswords] = useState<Passwords>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const [formErrors, setFormErrors] = useState<any>({});
  
  const [dropdownData, setDropdownData] = useState<DropdownItem[]>([]);
  const [channels, setChannels] = useState<string[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);

  const userRole = localStorage.getItem('role') as UserRole; 

  const isLoggedIn = (): boolean => {
    const sessionId = sessionStorage.getItem('sessionId');
    return sessionId !== null && sessionId.trim() !== '';
  };

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!isLoggedIn()) {
        navigate('/login');
        return;
      }

      try {
        const profileData = await getProfile();
        if (profileData && !profileData.error) {
          setProfileData({
            profileImage: profileData.profileImage || User,
            UserName: profileData.username || '',
            Email: profileData.email || '',
            Mobile: profileData.mobile || '',
            NIC: profileData.nic || '',
            Zone: profileData.zone || '',
            Region: profileData.region || '',
            Branch: profileData.branch || '',
            Channel: profileData.channel || '',
          });
        } else {
          console.error(profileData.error || 'Unknown error occurred');
        }
      } catch (error) {
        console.error('Error fetching profile data:', error);
      }
    };
    fetchProfileData();
  }, [navigate]);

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
          console.warn("Dropdown data is not an array.");
        }
      } catch (error) {
        console.error("Error fetching dropdown options:", error);
      }
    };
    
    fetchDropdownOptions();
  }, []);

  useEffect(() => {
    if (profileData) {
      const filteredZones = [...new Set(dropdownData.filter(item => item.channel === profileData.Channel).map(item => item.zone))];
      setZones(filteredZones);

      const filteredRegions = [...new Set(dropdownData.filter(item => item.zone === profileData.Zone).map(item => item.region))];
      setRegions(filteredRegions);

      const filteredBranches = [...new Set(dropdownData.filter(item => item.region === profileData.Region).map(item => item.branch))];
      setBranches(filteredBranches);
    }
  }, [profileData, dropdownData]);

  const handleProfileUpdate = async () => {
    if (!validateForm()) return; 

    try {
      const formattedProfileData = {
        email: profileData.Email,
        nic: profileData.NIC,
        mobile: profileData.Mobile,
        zone: profileData.Zone,
        region: profileData.Region,
        branch: profileData.Branch,
        channel: profileData.Channel,
      };

      const result = await updateProfile(formattedProfileData);
      alert('Profile updated successfully.');
      console.log('Profile updated successfully:', result.message || 'Profile updated');
      navigate('/profile');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile.');
    }
  };

  const validateForm = (): boolean => {
    const errors: any = {};
    if (!profileData?.UserName) errors.UserName = 'Candidate Name is required';
    if (!profileData?.Mobile){ 
      errors.Mobile = 'Mobile number is required';
    } else {
      let mobile = profileData.Mobile.trim();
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
    if (!profileData?.Email) {
      errors.Email = 'Email is required.';
    } else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(profileData?.Email)) {
      errors.Email = 'Please enter a valid email address.';
    }
    if (!profileData?.NIC) {
      errors.NIC = 'NIC is required';
    } else if (profileData.NIC.length !== 10 && profileData.NIC.length !== 12) {
      errors.NIC = 'NIC must be 10 or 12 characters long.';
    }
    if (!profileData?.Zone) errors.Zone = 'Zone is required';
    if (!profileData?.Region) errors.Region = 'Region is required';
    if (!profileData?.Branch) errors.Branch = 'Branch is required';
    if (!profileData?.Channel) errors.Channel = 'Channel is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordChange = async () => {
    if (!validatePasswordData()) {
      return;
    }

    try {
      const response = await changePassword(passwords);
      if (response.Status === 'Success' || response.status === 'Success') {
        alert('Password changed successfully.');
        setPasswords({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        alert(response.Status || response.status || 'Failed to change password.');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Failed to change password.');
    }
  };

  const validatePasswordData = (): boolean => {
    const { currentPassword, newPassword, confirmPassword } = passwords;

    // Check if passwords are not empty
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Please fill out all password fields.');
      return false;
    }

    // Ensure the new password and confirm password match
    if (newPassword !== confirmPassword) {
      alert('New password and confirm password do not match.');
      return false;
    }

    // New password strength validation (min length 8, at least one number, one uppercase letter)
    const passwordStrengthRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_#-<>()])[A-Za-z\d@$!%*?&_#-<>()]{8,}$/;
    if (!passwordStrengthRegex.test(newPassword)) {
      alert('New password must be at least 8 characters long and contain at least one uppercase letter and one number.');
      return false;
    }

    return true;
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsModalOpen(true);
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleModalConfirm = async () => {
    setIsModalOpen(false);
    await handleProfileUpdate();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (profileData) {
      let updatedProfile = { ...profileData, [name]: value };
      if (name === 'Channel') {
        updatedProfile = { ...updatedProfile, Zone: '', Region: '', Branch: '' };
      } else if (name === 'Zone') {
        updatedProfile = { ...updatedProfile, Region: '', Branch: '' };
      } else if (name === 'Region') {
        updatedProfile = { ...updatedProfile, Branch: '' };
      }
      setProfileData(updatedProfile);
    }
  };

  const handlePasswordFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <Modal
        show={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleModalConfirm}
        title="Confirm Save"
      >
        <p>Are you sure you want to save these changes?</p>
      </Modal>

      <div className="flex flex-col items-center">
        <img
          src={profileData.profileImage as string}
          alt="Profile"
          className="w-32 h-32 rounded-full object-cover mb-4"
        />
        <div className="flex space-x-2">
          <label className="bg-CustomYellow text-white py-2 px-4 rounded-md cursor-pointer">
            Upload
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setProfileData(prev => ({ ...prev, profileImage: reader.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <div className="bg-white p-4 rounded-md shadow-md dark:bg-slate-900">
          <form onSubmit={onSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 dark:text-gray-300">
              {['UserName', 'Email', 'Mobile', 'NIC', 'Channel', 'Zone', 'Region', 'Branch']
              .filter((key) => {
                if (['Zone', 'Region', 'Branch', 'Channel'].includes(key)) {
                  return !(userRole === 'Admin' || userRole === 'Trainer');
                }
                return true;
              })
              .map((key) => {
                const value = profileData[key as keyof ProfileData];
                // Make the UserName field non-editable
                if (key === 'UserName') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <input
                        type="text"
                        name={key}
                        value={value}
                        className="mt-1 block w-full bg-gray-200 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-700"
                        disabled 
                      />
                    </div>
                  );
                }
                if (key === 'Channel') {
                  return (
                    <div key={key} className="mb-4 px-2">
                      <label className="block mb-1 font-medium">{key}</label>
                      <select
                        name={key}
                        value={value}
                        onChange={handleInputChange}
                        className="w-full bg-gray-100 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-800"
                        disabled={!isEditing}
                      >
                        <option value="">Select {key}</option>
                        {channels.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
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
                      <select
                        name={key}
                        value={value}
                        onChange={handleInputChange}
                        className="w-full bg-gray-100 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-800"
                        disabled={!isEditing}
                      >
                        <option value="">Select {key}</option>
                        {zones.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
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
                      <select
                        name={key}
                        value={value}
                        onChange={handleInputChange}
                        className="w-full bg-gray-100 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-800"
                        disabled={!isEditing}
                      >
                        <option value="">Select {key}</option>
                        {regions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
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
                      <select
                        name={key}
                        value={value}
                        onChange={handleInputChange}
                        className="w-full bg-gray-100 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-800"
                        disabled={!isEditing}
                      >
                        <option value="">Select {key}</option>
                        {branches.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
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

                return(
                  <div key={key} className="mb-4 px-2">
                    <label className="block mb-1 font-medium">{key}</label>
                    <input
                      type="text"
                      name={key}
                      value={profileData[key as keyof ProfileData]}
                      onChange={handleInputChange}
                      className="mt-1 block w-full bg-gray-100 py-2 px-5 border border-gray-300 rounded-md shadow-sm dark:bg-slate-800"
                      disabled={!isEditing}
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
            <div className="justify-end mt-4">
              {isEditing ? (
                <Button onClick={() => setIsModalOpen(true)}>Save Changes</Button>
              ) : (
                <Button onClick={handleEditClick}>Edit</Button>
              )}            
            </div>
          </form>
        </div>

        <div className="mt-8 bg-white p-4 rounded-md shadow-md dark:bg-slate-900">
          <form onSubmit={handlePasswordChange}>
            <div className="space-y-4">
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-semibold text-gray-700 dark:text-slate-200">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    value={passwords.currentPassword}
                    onChange={handlePasswordFieldChange}
                    required
                    className="w-11/12 px-3 py-2 mt-2 ml-3 border border-gray-300 dark:bg-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-CustomYellow"
                  />
                  <span
                    className="absolute inset-y-5 right-12 flex items-center pr-10 pt-2 text-lg cursor-pointer"
                    onClick={() => setShowCurrentPassword(prev => !prev)}
                  >
                    {showCurrentPassword ? (
                      <FaEye className="text-slate-900 dark:text-slate-300" />
                    ) : (
                      <FaEyeSlash className="text-slate-900 dark:text-slate-300" />
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 dark:text-slate-200">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    value={passwords.newPassword}
                    onChange={handlePasswordFieldChange}
                    required
                    className="w-11/12 px-3 py-2 mt-2 ml-3 border border-gray-300 dark:bg-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-CustomYellow"
                  />
                  <span
                    className="absolute inset-y-5 right-12 flex items-center pr-10 pt-2 text-lg cursor-pointer"
                    onClick={() => setShowNewPassword(prev => !prev)}
                  >
                    {showNewPassword ? (
                      <FaEye className="text-slate-900 dark:text-slate-300" />
                    ) : (
                      <FaEyeSlash className="text-slate-900 dark:text-slate-300" />
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 dark:text-slate-200">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={passwords.confirmPassword}
                    onChange={handlePasswordFieldChange}
                    required
                    className="w-11/12 px-3 py-2 mt-2 ml-3 border border-slate-300 dark:bg-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-CustomYellow"
                  />
                  <span
                    className="absolute inset-y-5 right-12 flex items-center pr-10 pt-2 text-lg cursor-pointer"
                    onClick={() => setShowConfirmPassword(prev => !prev)}
                  >
                    {showConfirmPassword ? (
                      <FaEye className="text-slate-900 dark:text-slate-300" />
                    ) : (
                      <FaEyeSlash className="text-slate-900 dark:text-slate-300" />
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 mb-2 mr-5 flex justify-end">
            <Button onClick={handlePasswordChange}>Change Password</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
