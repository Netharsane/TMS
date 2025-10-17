// Admin
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Form from "../Components/Form";
import { createUser, getNextUserID, getDropdownData } from "../Services/api";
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
    type: "text" | "select" | "date" | "password";
    placeholder?: string;
    options?: DropdownOption[];
}

const CreateUser = () => {
  const [formData, setFormData] = useState({
      FirstName: "",
      LastName: "",
      NIC: "",
      EPF : "",
      Email: "",
      Mobile: "",
      UserName: "",
      Password: "",
      Zone: "",
      Region: "",
      Channel: "",
      Branch: "",
      UserRole: "",
      UserID: "",
      RoleID: "",
  });

  const [loading, setLoading] = useState(true);
  const [dropdownData, setDropdownData] = useState({
    channels: [] as DropdownOption[],
    zones: [] as DropdownOption[],
    regions: [] as DropdownOption[],
    branches: [] as DropdownOption[],
  });
  const [filteredZones, setFilteredZones] = useState([] as DropdownOption[]);
  const [filteredRegions, setFilteredRegions] = useState([] as DropdownOption[]);
  const [filteredBranches, setFilteredBranches] = useState([] as DropdownOption[]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);  
    
  useEffect(() => {
    const fetchNextUserID = async () => {
      setLoading(true);
      try {
        const response = await getNextUserID();
        setFormData((prevData) => ({
          ...prevData,
          UserID: response.UserID,
        }));
      } catch (error) {
        console.error("Error fetching next UserID:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchDropdownData = async () => {
      try {
        const data = await getDropdownData();
        const channels = Array.from(new Set(data.dropdownData.map((item: any) => item.channel)))
        .map((channel) => ({ value: channel as string, label: channel as string }));
        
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
        console.error("Error fetching dropdown data:", error);
      }
    };
    fetchNextUserID();
    fetchDropdownData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    if (e.target instanceof HTMLSelectElement) {
      if (name === "Channel") {
        handleChannelChange(value);
      } else if (name === "Zone") {
        handleZoneChange(value);
      } else if (name === "Region") {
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

  const validatePassword = (password: string): boolean => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_#-<>()])[A-Za-z\d@$!%*?&_#-<>()]{8,}$/;
    return passwordRegex.test(password);
  };

  const validateForm = () => {
    let validationErrors: { [key: string]: string } = {};

    if (!formData.FirstName) validationErrors.FirstName = "User first name is required.";
    if (!formData.LastName) validationErrors.LastName = "User last name is required.";
    if (!formData.NIC) {
      validationErrors.NIC = 'NIC number is required.';
    } else if (formData.NIC.length === 10) {
      const nicPattern = /^[0-9]{9}[VvXx]$/;
      if (!nicPattern.test(formData.NIC)) {
      validationErrors.NIC = 'Please enter correct NIC number';
      }
    } else if (formData.NIC.length === 12) {
      const nicPattern = /^[0-9]{12}$/;
      if (!nicPattern.test(formData.NIC)) {
      validationErrors.NIC = 'NIC must be 12 digits long.';
      }
    } else {
      validationErrors.NIC = 'NIC must be either 10 or 12 characters long.';
    }
    if (!formData.EPF) validationErrors.EPF = "EPF number is required.";
    if (!formData.Email) {
      validationErrors.Email = 'Email address is required.';
    } else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(formData.Email)) {
      validationErrors.Email = 'Please enter a valid email address.';
    }
    if (!formData.Mobile) {
      validationErrors.Mobile = 'Mobile number is required.';
    } else if (!/^\d{10}$/.test(formData.Mobile)) {
      validationErrors.Mobile = 'Mobile number must be 10 digits.';
    }
    if (!formData.UserName) validationErrors.UserName = "Username is required.";
    if (!formData.Password) {
      validationErrors.Password = 'Password is required.';
    } else if ( !validatePassword(formData.Password)) {
      validationErrors.Password = "Password must be atleast 8 characters long and include one uppercase letter, one lowercase letter, one digit, and one special character.";
    }
    if (!formData.UserRole) validationErrors.UserRole = "User role is required.";
    if (formData.UserRole === "Zonal Manager") {
    if (!formData.Channel) validationErrors.Channel = 'Channel is required for Zonal Manager.';
    if (!formData.Zone) validationErrors.Zone = 'Zone is required for Zonal Manager.';
    if (!formData.Region) validationErrors.Region = 'Region is required for Zonal Manager.';
    if (!formData.Branch) validationErrors.Branch = 'Branch is required for Zonal Manager.';
  }

  setErrors(validationErrors);
  return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async () => {
  if (!validateForm()) return;

  console.log("Submitting user data:", formData);
  try {
    const response = await createUser(formData);
    console.log("User created:", response);
    navigate("/admin");
  } catch (error) {
    console.error("Error creating user:", error);
  }
};



  const fields: FormField[] = [
    { label: "First Name", name: "FirstName", type: "text", placeholder: "Enter First Name" },
    { label: "Last Name", name: "LastName", type: "text", placeholder: "Enter Last Name" },
    { label: "Mobile", name: "Mobile", type: "text", placeholder: "Enter Mobile Number" },
    { label: "Email", name: "Email", type: "text", placeholder: "Enter Email Address" },
    { label: "NIC", name: "NIC", type: "text", placeholder: "Enter NIC Number" },
    { label: "EPF", name: "EPF", type: "text", placeholder: "Enter EPF Number" },
    { label: "UserName", name: "UserName", type: "text", placeholder: "Enter Username" },
    { label: "Password", name: "Password", type: "password", placeholder: "Enter Password" },
    {
      label: "User Role",
      name: "UserRole",
      type: "select",
      options: [
        { value: "Admin", label: "Admin" },
        { value: "Trainer", label: "Trainer" },
        { value: "Zonal Manager", label: "Zonal Manager" },
      ],
    },
  ];

  if (formData.UserRole === "Zonal Manager") {
    fields.push(
      { label: "Channel", name: "Channel", type: "select", options: dropdownData.channels },
      { label: "Zone", name: "Zone", type: "select", options: filteredZones },
      { label: "Region", name: "Region", type: "select", options: filteredRegions },
      { label: "Branch", name: "Branch", type: "select", options: filteredBranches }
    );
  }

  return (
    <div className="flex p-0 lg:p-6 justify-center items-center min-h-full rounded-md bg-gray-100 dark:bg-gray-800">
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <Form
            title="Add User"
            formData={formData}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
            fields={fields}
            errors={errors}
          />
          <Modal
            show={showModal}
            onClose={() => setShowModal(false)}
            onConfirm={handleSubmit}
            title="Confirm Candidate Creation"
          >
            <p>Are you sure you want to create this candidate?</p>
          </Modal>
        </>
      )}
    </div>
  );
};

export default CreateUser;