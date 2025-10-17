// ZonalManagerDashboard
import React, { useEffect, useState } from 'react';
import { Typography, useMediaQuery } from '@mui/material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartOptions, ScriptableContext, Color } from 'chart.js';
import { getStatusCount } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StatusVsCandidateCountBarChart: React.FC = () => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const isTablet = useMediaQuery('(max-width:900px)');
  const [loading, setLoading] = useState(true); 

  
  const [statusData, setStatusData] = useState<any>({
    labels: [], // This will hold status names like 'CDS1', 'Pending Code', etc.
    datasets: [
      {
        label: 'Candidate Count',
        data: [], // This will hold the counts for each status
        backgroundColor: (context: ScriptableContext<'bar'>): Color => {
          const { chart } = context;
          const { ctx, chartArea } = chart;

          if (!chartArea) {
            return 'rgba(75, 190, 198, 0.8)';
          }

          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(75, 190, 198, 0.8)');
          gradient.addColorStop(1, 'rgba(153, 102, 255, 0.8)');

          return gradient;
        },
        borderColor: '#1A535C',
        borderWidth: 1.5,
        hoverBackgroundColor: '#20A39E',
        hoverBorderColor: '#1A535C',
        borderRadius: 7,
        barThickness: isMobile ? 15 : isTablet ? 20 : 25,
      },
    ],
  });

  const chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: isMobile ? 'bottom' : 'top' as const,
        labels: {
          color: 'grey',
          font: {
            size: isMobile ? 12 : 14,
            family: 'Arial',
            weight: 'bold',
          },
          padding: 10,
        },
      },
      datalabels: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#333',
        titleColor: '#FFF',
        bodyColor: '#FFF',
        borderColor: '#26A69A',
        borderWidth: 1.5,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          color: '#e0e0e0',
        },
        ticks: {
          color: 'grey',
          font: {
            size: isMobile ? 10 : 12,
            family: 'Arial',
          },
        },
      },
      y: {
        grid: {
          color: '#e0e0e0',
        },
        ticks: {
          color: 'grey',
          font: {
            size: isMobile ? 10 : 12,
            family: 'Arial',
          },
        },
        suggestedMin: 0,
      },
    },
  };

  useEffect(() => {
    // Fetch the status count data from the API
    const fetchStatusCount = async () => {
      setLoading(true);  
      const statusCountData = await getStatusCount();
      if (statusCountData) {
        const labels = statusCountData.map((item: any) => item.Status); 
        const data = statusCountData.map((item: any) => item.StatusCount); 

        setStatusData({
          labels: labels,
          datasets: [
            {
              label: 'Candidate Count',
              data: data,
              backgroundColor: (context: ScriptableContext<'bar'>): Color => {
                const { chart } = context;
                const { ctx, chartArea } = chart;

                if (!chartArea) {
                  return 'rgba(75, 190, 198, 0.8)';
                }

                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(75, 190, 198, 0.8)');
                gradient.addColorStop(1, 'rgba(153, 102, 255, 0.8)');

                return gradient;
              },
              borderColor: '#1A535C',
              borderWidth: 1.5,
              hoverBackgroundColor: '#20A39E',
              hoverBorderColor: '#1A535C',
              borderRadius: 7,
              barThickness: isMobile ? 25 : isTablet ? 30 : 40,
            },
          ],
        });
      }
      setLoading(false);  // Set loading to false once data is fetched
    };

    fetchStatusCount();
  }, []); // Empty dependency array means this will run once when the component mounts

  return (
    <div className="bg-slate-100 dark:bg-slate-900 w-full h-full flex flex-col items-center justify-center mx-auto py-5 px-8 rounded-lg border-4 border-gray-300 shadow-md">
      <Typography
        variant='h5'
        className="text-center text-black dark:text-slate-300 mb-5 font-bold"
        gutterBottom
      >
        Status vs Candidate Count
      </Typography>

      <div className={`w-full ${isMobile ? 'h-[250px]' : isTablet ? 'h-[300px]' : 'h-[376px]'}`}>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <Bar data={statusData} options={chartOptions} />
        )}
      </div>
    </div>
  );
};

export default StatusVsCandidateCountBarChart;
