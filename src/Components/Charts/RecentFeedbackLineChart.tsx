// Admin Dashboard
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { getTrainerRatings } from '../../Services/api';
import { Typography } from '@mui/material';
import LoadingSpinner from '../LoadingSpinner';

const RecentFeedbackLineChart: React.FC = () => {
  const [trainerData, setTrainerData] = useState<{ name: string; score: number }[]>([]);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const fetchTrainerRatings = async () => {
      setLoading(true);
      try {
        const data = await getTrainerRatings();
        setTrainerData(
          data.map(trainer => ({
            name: trainer.trainername,
            score: trainer.average_rating,
          }))
        );
      } catch (error) {
        console.error('Error fetching trainer ratings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainerRatings();
  }, []);

  const data = {
    labels: trainerData.map(trainer => trainer.name),
    datasets: [
      {
        label: "Trainer's average rating ",
        data: trainerData.map(trainer => trainer.score),
        fill: true,
        borderColor: '#4caf50',
        backgroundColor: 'rgba(76, 175, 80, 0.3)',
        tension: 0.2,
        pointBackgroundColor: '#2e8b57',
        pointBorderColor: '#ffffff',
        pointRadius: 4,
        pointHoverRadius: 7,
        datalabels: {
          display: false,
        },
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        title: {
          display: true,
          text: 'Trainers',
          font: {
            size: 14,
            family: 'Arial',
            weight: 'bold' as 'bold',
          },
          color: 'grey',
        },
        ticks: {
          font: {
            size: 12,
            family: 'Arial',
          },
          color: '#666',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)', 
        },
      },
      y: {
        title: {
          display: true,
          text: 'Average Rating',
          font: {
            size: 14,
            family: 'Arial',
            weight: 'bold' as 'bold',
          },
          color: 'grey',
        },
        ticks: {
          font: {
            size: 12,
            family: 'Arial',
          },
          color: '#666',
          stepSize: 0.5,
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        suggestedMin: 0,
      },
    },
  };

  return (
    <div
      className="bg-slate-100 dark:bg-slate-900 rounded-3xl border-4 border-gray-300 shadow-lg p-6 mx-auto my-6 flex w-full items-center justify-center"
      style={{ height: '500px', width: '100%' }}
    >
      <div className="w-full max-w- h-full mx-auto flex flex-col items-center justify-center">
        <Typography variant="h5" className="text-center mb-4">
          Average Rating
        </Typography>
        <div className="w-full h-full">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <Line data={data} options={options} />
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentFeedbackLineChart;
