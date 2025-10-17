// Admin Dashboard
import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Typography } from '@mui/material';
import { getTrainingCountByStatus } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const TrainingsOverViewPieChart: React.FC = () => {
  const [chartData, setChartData] = useState({
    labels: [] as string[],
    datasets: [
      {
        data: [] as number[],
        backgroundColor: ['#3f51b5', '#8e24aa', '#40e0d0', '#4caf50'],
        hoverBackgroundColor: ['#000080', '#800080', '#008080', '#388e3c'],
      },
    ],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrainingData = async () => {
      try {
        const statusCounts = await getTrainingCountByStatus();
        const labels: string[] = [];
        const counts: number[] = [];
        statusCounts.forEach((item: { Status: string; Count: number }) => {
          labels.push(item.Status);
          counts.push(item.Count);
        });

        setChartData({
          labels,
          datasets: [
            {
              data: counts,
              backgroundColor: ['#3f51b5', '#8e24aa', '#40e0d0', '#4caf50'],
              hoverBackgroundColor: ['#000080', '#800080', '#008080', '#388e3c'],
            },
          ],
        });
      } catch (error) {
        console.error('Error fetching training data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainingData();
  }, []);

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 11,
          color: '#607D8B',

        },
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const label = context.label || '';
            const value = context.raw || '';
            return `${label}: ${value}`;
          },
        },
      },
      datalabels: {
        formatter: (value: number, context: any) => {
          const total = context.dataset.data.reduce((acc: number, curr: number) => acc + curr, 0);
          const percentage = ((value / total) * 100).toFixed(2);
          return `${percentage}%`;
        },
        color: '#E0E0E0',
        font: {
          weight: 'bold',
          size: 14,
        },
        anchor: 'center',
        align: 'center',
      },
    },
  };

  return (
    <div
      className="bg-slate-100 dark:bg-slate-900 rounded-3xl border-4 border-gray-300 shadow-md p-6 mx-auto flex items-center justify-center"
      style={{ height: '500px', width: '100%' }}
    >
      <div className="w-full max-w-[350px] h-full flex flex-col items-center justify-center">
        <Typography
          variant="h5"
          className="text-center mb-3 mt-3 dark:text-slate-300"
        >
          Trainings Overview
        </Typography>
        <div className="w-full h-full">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <Doughnut data={chartData} options={options} />
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainingsOverViewPieChart;
