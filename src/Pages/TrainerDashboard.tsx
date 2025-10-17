// TrainerDashboard
import React, { useState, useEffect } from 'react';
import { Typography, Snackbar, Alert } from '@mui/material';
import TrainerRatingsPieChart from '../Components/Charts/TrainerRatingPieChart';
import MonthlyTrainingStatusBarChart from '../Components/Charts/MonthlyTrainingStatusBarChart';
import CandidateParticipationLineChart from '../Components/Charts/CandidateParticipationLineChart';
import MyTrainingsTable from '../Components/Tables/MyTrainingTable';
import MyDatePicker from '../Components/MyDatePicker';
import { useLocation } from 'react-router-dom';

const TrainerDashboard: React.FC = () => {
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [showSnackbar, setShowSnackbar] = useState<boolean>(false);
  const location = useLocation();
  const successMessage = location.state?.successMessage;

  useEffect(() => {
    if (successMessage) {
      setShowSnackbar(true);
      const timer = setTimeout(() => {
        setShowSnackbar(false);
      }, 2000); // 2 seconds

      return () => clearTimeout(timer);
    }
  }, [successMessage]);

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
      
      <Typography 
        variant="h5" 
        className="text-black dark:text-slate-300 mb-5 px-5 font-semibold tracking-wide text-xl" 
        style={{ textShadow: '1px 1px 5px rgba(0, 0, 0, 0.1)' }} >
        👋 Welcome to Trainer Dashboard !
      </Typography>

      <div className="grid grid-cols-1 gap-10 mt-10 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-2"><TrainerRatingsPieChart /></div>
        <div className="col-span-2"><MonthlyTrainingStatusBarChart /></div>
        <div className="col-span-2"><CandidateParticipationLineChart /></div>
        <div className="col-span-2"><MyTrainingsTable /></div>
      </div>
      <div className="mb-8 mt-10 px-8 py-5">
        <div className="text-xl font-bold text-slate-800 dark:text-slate-100  mb-5 mt-3 tracking-wide">
          My Training Calendar
        </div>
        <MyDatePicker startDate={startDate} setStartDate={setStartDate} />
      </div>
  </div>
  );
};

export default TrainerDashboard;