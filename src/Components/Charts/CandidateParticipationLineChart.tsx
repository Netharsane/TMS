// TrainerDashboard
import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Typography, IconButton, Tooltip, ButtonGroup, Button } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { Chart as ChartJS, registerables } from 'chart.js';
import { getDailyAttendanceCount } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

ChartJS.register(...registerables);

interface AttendanceData {
  TrainingName: string;
  AttendanceDate: string;
  CandidateCount: number;
}

const CandidateParticipationLineChart: React.FC = () => {
  const [selectedTraining, setSelectedTraining] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [trainingNames, setTrainingNames] = useState<string[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDailyAttendanceCount('') as AttendanceData[];
        if (data) {
          const uniqueTrainingNames = [...new Set(data.map((item) => item.TrainingName))];
          setTrainingNames(uniqueTrainingNames);
  
          const uniqueDates = [...new Set(data.map((item) => item.AttendanceDate))].sort();
          setDates(uniqueDates);
  
          const formattedData = uniqueTrainingNames.map((training) => {
            return uniqueDates.map((date) => {
              const entry = data.find(
                (item) => item.TrainingName === training && item.AttendanceDate === date
              );
              return entry ? entry.CandidateCount : null; 
            });
          });
  
          setChartData(formattedData);
        }
      } catch (error) {
        console.error("Error fetching attendance data:", error);
      } finally {
        setLoading(false); 
      }
    };
    fetchData();
  }, []);
  

  const colorPalette = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
    '#c71585', '#00fa9a', '#ffa07a', '#800000', '#0000ff', '#006400',
  ];

  const datasets = chartData.map((data, index) => {
    const training = trainingNames[index];
    return {
      label: training,
      data,
      fill: true,
      borderColor: colorPalette[index],
      backgroundColor: (context: any) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, `${colorPalette[index]}77`);
        gradient.addColorStop(1, `${colorPalette[index]}00`);
        return gradient;
      },
      tension: 0.3,
      pointRadius: 5,
      pointHoverRadius: 8,
      hidden: selectedTraining !== null && selectedTraining !== training,
    };
  });

  const data = {
    labels: dates,
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#d3d3d3',
          borderDash: [5, 5],
        },
        title: {
          display: true,
          text: 'No of Candidates',
          font: {
            size: 14,
            weight: 'bold' as const,
          },
        },
        ticks: {
          stepSize: 1, 
          callback: (tickValue: string | number) => {
            return Number.isInteger(tickValue) ? tickValue : null;
          },
        },
      },
      x: {
        grid: {
          color: '#d3d3d3',
          borderDash: [5, 5],
        },
        title: {
          display: true,
          text: 'Training Date',
          font: {
            size: 14,
            weight: 'bold' as const,
          },
        },
      },
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          boxWidth: 10,
          padding: 8,
          color: 'grey',
          font: {
            size: 12,
            weight: 'normal' as const,
          },
        },
      },
      datalabels: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#fff',
        titleColor: '#333',
        bodyColor: '#666',
        borderWidth: 1,
        borderColor: '#ccc',
        cornerRadius: 10,
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ${context.raw} candidates`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-slate-100 dark:bg-slate-900 w-full max-w-5xl h-full flex items-center justify-center mx-auto rounded-3xl border-4 border-gray-300 shadow-md p-5 flex-col">
      <div className="flex justify-center items-center space-x-4 mb-4">
        <Typography variant="h5" className="font-bold text-slate-800 dark:text-slate-200">
          Candidate Participation
        </Typography>
        <Tooltip title="This chart displays the number of candidates who participated in each training session">
          <IconButton className="text-slate-600 dark:text-slate-300">
            <InfoIcon />
          </IconButton>
        </Tooltip>
      </div>
      <div className="w-full h-11/12 mt-3 flex justify-center">
        <ButtonGroup className="flex-wrap">
          {trainingNames.map((training) => (
            <Button
              key={training}
              variant={selectedTraining === training ? 'contained' : 'outlined'}
              className="text-gray-700 dark:text-gray-300 m-1"
              onClick={() => setSelectedTraining(selectedTraining === training ? null : training)}
            >
              {training}
            </Button>
          ))}
        </ButtonGroup>
    </div>

      <div className="w-full h-full">
                {loading ? (
                  <LoadingSpinner />
                ) : (
                  <Line data={data} options={options} />
                )}
              </div>

    </div>
  );
};

export default CandidateParticipationLineChart;
