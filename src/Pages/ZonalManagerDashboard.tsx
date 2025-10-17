// ZonalManagerDashboard
import React, { useEffect, useState } from 'react';
import { Typography, Popover, Snackbar, Alert } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CandidateCount from '../Components/Count/CandidateCount';
import TrainingCount from '../Components/Count/TrainingCount';
import { getCandidateCount, getTrainingCount } from '../Services/api';
import MyDatePicker from '../Components/MyDatePicker';
import StatusVsCandidateCountBarChart from '../Components/Charts/StatusVsCandidateCountBarChart';
import TrainingMissedCandidatesTable from '../Components/Tables/TrainingMissedCandidatesTable'; 
import { useLocation } from 'react-router-dom';

const ZonalManagerDashboard: React.FC = () => {
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [candidateNames, setCandidateNames] = useState<string[]>([]);
  const [trainerNames, setTrainerNames] = useState<string[]>([]);
  const [candidateCount, setCandidateCount] = useState<number>(0);
  const [trainingCount, setTrainingCount] = useState<number>(0);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const username = localStorage.getItem('username') || 'User';
  const [showSnackbar, setShowSnackbar] = useState<boolean>(false);
  const location = useLocation();
  const successMessage = location.state?.successMessage;

  // Automatically show the Snackbar if there's a success message
   useEffect(() => {
    if (successMessage) {
      setShowSnackbar(true);
      const timer = setTimeout(() => {
        setShowSnackbar(false);
      }, 5000); // 5 seconds
  
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleModalClose = () => {
    setOpenModal(false);
    setCandidateNames([]); 
    setTrainerNames([]); 
  };

  useEffect(() => {
    const fetchCandidateCount = async () => {
      try {
        const count = await getCandidateCount();
        setCandidateCount(count);
      } catch (error) {
        console.error('Failed to fetch candidate count:', error);
      }
    };

    fetchCandidateCount();
  }, []);

  useEffect(() => {
    const fetchTrainingCount = async () => {
      try {
        const count = await getTrainingCount();
        setTrainingCount(count);
      } catch (error) {
        console.error('Failed to fetch training count:', error);
      }
    };

    fetchTrainingCount();
  }, []);

  const handleCalendarClose = () => {
    setAnchorEl(null);
  };

  const toggleCalendar = () => {
    setShowCalendar(!showCalendar);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'calendar-popover' : undefined;


  return (
    <div className="flex-grow p-3 relative text-gray-900 dark:text-slate-300">
      <Snackbar
        open={showSnackbar}
        onClose={() => setShowSnackbar(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ mt: 8 }}
      >
        <Alert
          onClose={() => setShowSnackbar(false)}
          severity="success"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

      <Typography variant="h5" className="text-black dark:text-slate-300 mb-5">
        Zonal Manager Dashboard
      </Typography>
      <Typography variant="h5" className="text-black font-semibold dark:text-slate-300  items-center space-x-2 mb-5 text-right">
        👋 Hello, {username}! 
      </Typography>

      <div className="grid grid-cols-1 sm:gap-16 gap-2 mt-10 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2  ">  
        <div className="col-span-1"><CandidateCount count={candidateCount} /></div>
        <div className="col-span-1"><TrainingCount count={trainingCount} /></div>
      </div>

      <div className="grid grid-cols-1 sm:gap-12 gap-2 mt-10 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2  ">  
        <div className="col-span-1">
        <div>
        <Typography 
          variant="h5" 
          className="text-blue-700 dark:text-blue-400 mb-6 font-bold tracking-wide"
        >
          Missed Training Candidates
          <br/> <br/>
        </Typography>
          <TrainingMissedCandidatesTable />
      </div>

        </div>
        <div className="col-span-1">
        <StatusVsCandidateCountBarChart />
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-black dark:border-white border-4 w-full max-w-xs p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {candidateNames.length > 0 ? 'Candidate Details' : 'Trainer Details'}
              </h2>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={handleModalClose}
                aria-label="close"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto max-h-64">
              <ul className="space-y-2">
                {candidateNames.length > 0 &&
                  candidateNames.map((name, index) => (
                    <li key={index} className="ml-3 p-2 border-b border-gray-500 dark:border-gray-200">
                      <span>{name}</span>
                    </li>
                  ))
                }
                {trainerNames.length > 0 &&
                  trainerNames.map((name, index) => (
                    <li key={index} className="ml-3 p-2 border-b border-gray-200">
                      <span>{name}</span>
                    </li>
                  ))
                }
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-2 right-2 flex flex-col space-y-2 z-[1300]">
        <button onClick={toggleCalendar} className="mb-1 transition-colors duration-300 text-primary hover:text-secondary">
          <CalendarMonthIcon className="text-xl" style={{ fontSize: '2.5rem' }} />
        </button>
      </div>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleCalendarClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <div className="p-2">
          <MyDatePicker startDate={startDate} setStartDate={setStartDate} />
        </div>
      </Popover>

      {showCalendar && (
        <div className="fixed bottom-4 right-20 z-50">
          <div className="p-2">
            <MyDatePicker startDate={startDate} setStartDate={setStartDate} />
          </div>
        </div>
      )}
        
    </div>
  );
};

export default ZonalManagerDashboard;