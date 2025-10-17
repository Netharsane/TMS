// TrainerDashboard
import React, { useEffect, useState } from 'react';
import { Typography } from '@mui/material';
import { Pie } from 'react-chartjs-2';
import { getTrainerFeedbackCount } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

const TrainerRatingsPieChart: React.FC = () => {
  const [trainerRatingsData, setTrainerRatingsData] = useState<any>(null);

  useEffect(() => {
    const fetchTrainerRatings = async () => {
      try {
        const ratingsData = await getTrainerFeedbackCount();
        const labels = Object.keys(ratingsData);
        const data: number[] = Object.values(ratingsData);
        const totalFeedbacks = data.reduce((acc: number, val: number) => acc + val, 0);

        setTrainerRatingsData({
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: ['#FF6B6B', '#FFD700', '#20B2AA', '#32cd32'], 
              hoverBackgroundColor: ['#dc143c', '#daa520', '#1e90ff', '#388e3c'],
              borderColor: '#fff', 
              borderWidth: 2, 
            },
          ],
          totalFeedbacks: totalFeedbacks,
        });
      } catch (error) {
        console.error('Failed to fetch trainer ratings:', error);
      }
    };

    fetchTrainerRatings();
  }, []);

  if (!trainerRatingsData) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-slate-100 dark:bg-slate-900 w-full h-full flex flex-col items-center justify-center mx-auto p-5 rounded-lg border-4 border-gray-300 shadow-md">
      <Typography 
        variant="h4" 
        className="text-center text-black dark:text-slate-200 mb-5"
      >
        Trainer Ratings
      </Typography>
      <div className="w-full h-[380px]">
        <Pie
          data={trainerRatingsData}
          options={{
            maintainAspectRatio: false,
            responsive: true,
            cutout: '0%',
            plugins: {
              legend: {
                display: true,
                position: 'bottom',
                labels: {
                  usePointStyle: true,
                  padding: 20,
                  boxWidth: 15, 
                  font: {
                    size: 13,
                    weight: 'bold' as const,
                  },
                },
              },
              tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                titleColor: '#1E3A8A', 
                bodyColor: '#374151', 
                borderWidth: 2,
                borderColor: '#3B82F6', 
                cornerRadius: 5,
                padding: 12,
                callbacks: {
                  title: (tooltipItems) => {
                    return `📌 Trainer: ${tooltipItems[0].label + " Feedback"}`;
                  },
                  label: (tooltipItem) => {
                    const { raw } = tooltipItem;
                    const percentage = ((raw as number) / trainerRatingsData.totalFeedbacks) * 100;
                    return [`👥No of Feedbacks: ${raw}`, `📊 ${percentage.toFixed(2)}%`];
                  },
                },
              },
            },
            animation: {
              duration: 1000, 
              easing: 'easeOutBounce', 
            },
          }}
        />
      </div>
    </div>
  );
};

export default TrainerRatingsPieChart;
