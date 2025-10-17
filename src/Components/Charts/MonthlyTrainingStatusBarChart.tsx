//TrainerDashboard
import React, { useEffect, useState } from 'react';
import { Typography, useMediaQuery, Grid, Snackbar } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartOptions } from 'chart.js';
import { completedTraining, inProgressTraining, scheduledTraining, cancelledTraining, } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const MonthlyTrainingStatusBarChart: React.FC = () => {
  const [completedData, setCompletedData] = useState<any[]>([]);
  const [inProgressData, setInProgressData] = useState<any[]>([]);
  const [scheduledData, setScheduledData] = useState<any[]>([]);
  const [cancelledData, setCancelledData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [openSnackbar, setOpenSnackbar] = useState<boolean>(false);
  const isMobile = useMediaQuery('(max-width:600px)');
  const isTablet = useMediaQuery('(max-width:900px)');
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const fetchTrainings = async () => {
      try {
        const completed = await completedTraining();
        const inProgress = await inProgressTraining();
        const scheduled = await scheduledTraining();
        const cancelled = await cancelledTraining();
        setCompletedData(completed);
        setInProgressData(inProgress);
        setScheduledData(scheduled);
        setCancelledData(cancelled);
      } catch (error) {
        console.error('Error fetching trainings data:', error);
        setError('Failed to fetch training data. Please try again later.');
        setOpenSnackbar(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainings();
  }, []);

  const labels = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const processData = (data: any[]) => {
    const monthlyData = Array(12).fill(0);
    data
      .filter((item) => item.Year === currentYear)
      .forEach((item) => {
        const monthIndex = item.Month - 1;
        monthlyData[monthIndex] = item.TrainingsCount;
      });
    return monthlyData;
  };

  const chartData = {
    labels,
    datasets: [
      {
        label: `Completed`,
        data: processData(completedData),
        backgroundColor: 'rgba(75, 190, 198, 0.8)',
        borderColor: '#498ca6',
        borderWidth: 1.5,
        hoverBackgroundColor: '#20A39E',
        hoverBorderColor: '#498ca6',
        borderRadius: 7,
        barThickness: isMobile ? 15 : isTablet ? 20 : 25,
      },
      {
        label: `In Progress`,
        data: processData(inProgressData),
        backgroundColor: 'rgba(255, 159, 64, 0.8)',
        borderColor: '#FF9800',
        borderWidth: 1.5,
        hoverBackgroundColor: '#FF5722',
        hoverBorderColor: '#FF9800',
        borderRadius: 7,
        barThickness: isMobile ? 15 : isTablet ? 20 : 25,
      },
      {
        label: `Scheduled`,
        data: processData(scheduledData),
        backgroundColor: 'rgba(153, 102, 255, 0.8)',
        borderColor: '#9C27B0',
        borderWidth: 1.5,
        hoverBackgroundColor: '#673AB7',
        hoverBorderColor: '#9C27B0',
        borderRadius: 7,
        barThickness: isMobile ? 15 : isTablet ? 20 : 25,
      },
      {
        label: `Cancelled`,
        data: processData(cancelledData),
        backgroundColor: 'rgba(244, 67, 54, 0.8)',
        borderColor: '#F44336',
        borderWidth: 1.5,
        hoverBackgroundColor: '#D32F2F',
        hoverBorderColor: '#F44336',
        borderRadius: 7,
        barThickness: isMobile ? 15 : isTablet ? 20 : 25,
      },
    ],
  };

  const chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hide legend inside the chart
      },
      tooltip: {
        backgroundColor: '#333',
        titleColor: '#FFF',
        bodyColor: '#FFF',
        borderColor: '#26A69A',
        borderWidth: 1.5,
        padding: 10,
        callbacks: {
          label: function (tooltipItem) {
            return `${tooltipItem.dataset.label}: ${tooltipItem.raw} Trainings`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: 'grey' },
        title: { display: true, text: 'Months', color: 'grey' },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#e0e0e0' },
        ticks: { color: 'grey' },
        title: { display: true, text: 'Training Count', color: 'grey' },
      },
    },
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-slate-100 dark:bg-slate-900 w-full h-full flex flex-col items-center justify-center mx-auto p-5 rounded-lg border-4 border-gray-300 shadow-md">
      <Typography
        variant="h5"
        className="text-center text-black dark:text-slate-300 mb-5 font-bold"
        gutterBottom
      >
        Trainings Status in {currentYear}
      </Typography>

      {/* Fixed Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-4">
        <div className="flex items-center">
          <span className="w-4 h-4 bg-teal-500 inline-block mr-2"></span> Completed
        </div>
        <div className="flex items-center">
          <span className="w-4 h-4 bg-orange-500 inline-block mr-2"></span> In Progress
        </div>
        <div className="flex items-center">
          <span className="w-4 h-4 bg-purple-500 inline-block mr-2"></span> Scheduled
        </div>
        <div className="flex items-center">
          <span className="w-4 h-4 bg-red-500 inline-block mr-2"></span> Cancelled
        </div>
      </div>

      <Grid container spacing={0} direction="row" justifyContent="center" alignItems="center">
        <Grid item xs={12} sm={10} md={10}>
          <div className="w-full overflow-x-auto">
            <div
              style={{
                width: labels.length * 100 + 'px',
                height: isMobile ? '250px' : isTablet ? '350px' : '420px',
              }}
            >
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </Grid>
      </Grid>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenSnackbar(false)}
        message={error}
      />
    </div>
  );
};

export default MonthlyTrainingStatusBarChart;
