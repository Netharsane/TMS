//Progress
import React, { useState, useEffect } from 'react';
import Table from '../Components/Tables/Table';
import SearchBar from '../Components/SearchBar';
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faDownload, faFilePen } from "@fortawesome/free-solid-svg-icons";
import { getProgress, getCompletedTrainingProgress } from '../Services/api';
import Status from '../Components/Status';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Button from '../Components/Button';
import LoadingSpinner from '../Components/LoadingSpinner';
import { Tooltip } from '@mui/material';

export interface ProgressData {
  TrainingID: string;
  CreateDate: string;
  TrainingType: string;
  TrainingName: string;
  StartDate: string;
  EndDate: string;
  Zone: string;
  Region: string;
  Format: string;
  TrainerName: string;
  confirmed: string;
  Status: string;
}

const Progress: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const [completedData, setCompletedData] = useState<ProgressData[]>([]);
  const [filteredCompletedData, setFilteredCompletedData] = useState<ProgressData[]>([]);

  const [inProgressData, setInPrgressData] = useState<ProgressData[]>([]);
  const [filteredData, setFilteredData] = useState<ProgressData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data: ProgressData[] = await getProgress();
        setInPrgressData(data);
        setFilteredData(data);
      } catch (error) {
        console.error('Error fetching In progress data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchCompletedData = async () => {
      try {
        const data: ProgressData[] = await getCompletedTrainingProgress();
        setCompletedData(data);
        setFilteredCompletedData(data);
      } catch (error) {
        console.error('Error fetching Completed progress data:', error);
      }
    };
    fetchCompletedData();
  }, []);

  const handleSearch = (query: string) => {
    if (query.trim() === '') {
      setFilteredData(inProgressData);
    } else {
      const filtered = inProgressData.filter((item: ProgressData) =>
        item.TrainingName.toLowerCase().includes(query.toLowerCase()) ||
        item.TrainerName.toLowerCase().includes(query.toLowerCase()) ||
        item.TrainingType.toLowerCase().includes(query.toLowerCase()) ||
        item.TrainingID.toLowerCase().includes(query.toLowerCase()) ||
        item.Format.toLowerCase().includes(query.toLowerCase()) ||
        item.Status.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredData(filtered);
    }
  };

  const handleSearchFunction = (query: string) => {
    if (query.trim() === '') {
      setFilteredCompletedData(completedData);
    } else {
      const filtered = completedData.filter((item: ProgressData) =>
        item.TrainingID.toLowerCase().includes(query.toLowerCase()) ||
        item.TrainingName.toLowerCase().includes(query.toLowerCase()) ||
        item.Format.toLowerCase().includes(query.toLowerCase()) ||
        item.TrainingType.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCompletedData(filtered);
    }
  };

  const handleManage = (TrainingID: string) => {
    navigate(`/manage_progress/${TrainingID}`);
  };

  const handleManageCompleted = (TrainingID: string) => {
    navigate(`/manage_completed_training/${TrainingID}`);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Progress');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'progress-Trainings_In_Progress.xlsx');
  };

  const downloadExcelFile = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredCompletedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Progress');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'progress-Trainings_Completed.xlsx');
  };

  const progressColumns = [
    { label: 'TrainingID', field: 'TrainingID' },
    { label: 'Date', field: 'CreateDate' },
    { label: 'Type', field: 'TrainingType' },
    { label: 'Training Name', field: 'TrainingName' },
    { label: 'Start Date', field: 'StartDate' },
    { label: 'End Date', field: 'EndDate' },
    { label: 'Format', field: 'Format' },
    {
      label: 'Status',
      field: 'Status',
      cell: (row: ProgressData) => <Status status={row.Status} type="training" />,
    },
    {
      label: 'Action',
      field: 'actions',
      cell: (row: ProgressData) => (
        <div className="flex justify-center space-x-2">
          <div
            className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
            onClick={() => handleManage(row.TrainingID)}
          >
            <FontAwesomeIcon icon={faPenToSquare} />
          </div>
        </div>
      ),
    },
  ];

  const completedProgressColumns = [
    { label: 'TrainingID', field: 'TrainingID' },
    { label: 'Date', field: 'CreateDate' },
    { label: 'Type', field: 'TrainingType' },
    { label: 'Training Name', field: 'TrainingName' },
    { label: 'Start Date', field: 'StartDate' },
    { label: 'End Date', field: 'EndDate' },
    { label: 'Format', field: 'Format' },
    {
      label: 'Status',
      field: 'Status',
      cell: (row: ProgressData) => <Status status={row.Status} type="training" />,
    },
    {
      label: 'Action',
      field: 'actions',
      cell: (row: ProgressData) => (
        <div className="flex justify-center space-x-2">
          <div
            className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
            onClick={() => handleManageCompleted(row.TrainingID)}
          >
            <FontAwesomeIcon icon={faFilePen} />
          </div>
        </div>
      ),
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-4 dark:text-gray-300">
      {/* In Progress Trainings */}
      <h2 className="text-3xl font-semibold mb-8 text-center text-slate-700 dark:text-slate-300 mt-6">
        Trainings in Progress
      </h2>
      <div className="flex justify-between mb-4">
        <Tooltip title="You can search by Training ID, Training Name, Trainer Name, Training Type, Format and Status" arrow>
          <span>
            <SearchBar onSearch={handleSearch} className="mr-8 mt-2 ml-auto" />
          </span>
        </Tooltip>
        <div className="flex space-x-2 mb-5">
          <Button onClick={downloadExcel}>
            Download <FontAwesomeIcon icon={faDownload} className="ml-2" />
          </Button>
        </div>
      </div>
      <Table columns={progressColumns} data={filteredData} />

      {/* Completed Trainings */}
      <h2 className="text-3xl font-semibold mb-8 text-center text-slate-700 dark:text-slate-300 mt-20">
        Completed Trainings
      </h2>
      <div className="flex justify-between mb-4">
        <Tooltip title="You can search by Training ID, Training Name, Training Type and Format" arrow>
          <span>
            <SearchBar onSearch={handleSearchFunction} className="mr-8 mt-2 ml-auto" />
          </span>
        </Tooltip>
        <div className="flex space-x-2 mb-5">
          <Button onClick={downloadExcelFile}>
            Download <FontAwesomeIcon icon={faDownload} className="ml-2" />
          </Button>
        </div>
      </div>
      <Table columns={completedProgressColumns} data={filteredCompletedData} />
    </div>
  );
};

export default Progress;
