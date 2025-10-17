// Admin Dashboard
import React, { useState, useEffect } from 'react';
import { Typography, Snackbar, Alert } from '@mui/material';
import TrainerCount from '../Components/Count/TrainerCount';
import TrainingCount from '../Components/Count/TrainingCount';
import CandidateCount from '../Components/Count/CandidateCount';
import TrainingOverviewPieChart from '../Components/Charts/TrainingsOverViewPieChart';
import FeedbackLineChart from '../Components/Charts/RecentFeedbackLineChart';
import MonthlyEnrollmentBarChart from '../Components/Charts/MonthlyEnrollmentBarChart';
import MyDatePicker from '../Components/MyDatePicker';
import { getTrainerCount, getCandidateCount, getTrainingCount } from '../Services/api';
import { useLocation } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [trainerCount, setTrainerCount] = useState<number>(0);
  const [candidateCount, setCandidateCount] = useState<number>(0);
  const [trainingCount, setTrainingCount] = useState<number>(0);
  const username = localStorage.getItem('username') || 'User';
  const [showSnackbar, setShowSnackbar] = useState<boolean>(false);
  const location = useLocation();
  const successMessage = location.state?.successMessage;

  useEffect(() => {
    if (successMessage) {
      setShowSnackbar(true);
      const timer = setTimeout(() => {
        setShowSnackbar(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    const fetchTrainerCount = async () => {
      try {
        const count = await getTrainerCount();
        setTrainerCount(count);
      } catch (error) {
        console.error('Failed to fetch trainer count:', error);
      }
    };
    fetchTrainerCount();
  }, []);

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
        style={{ textShadow: '1px 1px 5px rgba(0, 0, 0, 0.1)' }}
      >
        👋 Welcome Admin {username}!
      </Typography>

      <div className="grid grid-cols-1 gap-5 mt-10 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3">
        <div className="col-span-1"><TrainerCount count={trainerCount} /></div>
        <div className="col-span-1"><TrainingCount count={trainingCount} /></div>
        <div className="col-span-1"><CandidateCount count={candidateCount} /></div>
      </div>

      <div className="grid grid-cols-1 gap-10 mt-10 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-2"><TrainingOverviewPieChart /></div>
        <div className="col-span-2"><MonthlyEnrollmentBarChart /></div>
        <div className="col-span-2"><FeedbackLineChart /></div>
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

export default AdminDashboard;