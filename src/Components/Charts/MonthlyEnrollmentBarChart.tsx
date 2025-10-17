// Admin Dashboard
import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Typography, Select, MenuItem, FormControl, InputLabel, SelectChangeEvent } from '@mui/material';
import { getMonthlyEnrollmentData } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';

const MonthlyEnrollmentBarChart: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [enrollmentData, setEnrollmentData] = useState<Record<number, number[]>>({});
  const [years, setYears] = useState<number[]>([]); // Available years based on fetched data
  const [loading, setLoading] = useState(true); // State to manage loading

  useEffect(() => {
    // Fetch the data from the API when component mounts
    const fetchEnrollmentData = async () => {
      setLoading(true); // Set loading to true before fetching
      try {
        const data = await getMonthlyEnrollmentData();
        const parsedData: Record<number, number[]> = {};
        const uniqueYears = new Set<number>();

        data.forEach(({ Month, CandidateCount }) => {
          if (Month && typeof Month === 'string') {
            const [year, month] = Month.split('-');
            const monthIndex = parseInt(month) - 1;
            const yearNum = parseInt(year);
            
            if (!isNaN(monthIndex) && !isNaN(yearNum)) {
              uniqueYears.add(yearNum);
              if (!parsedData[yearNum]) {
                parsedData[yearNum] = Array(12).fill(0);
              }
              parsedData[yearNum][monthIndex] = CandidateCount;
            }
          } else {
            console.warn("Invalid Month format in API data:", { Month, CandidateCount });
          }
        });
        

        const sortedYears = Array.from(uniqueYears).sort((a, b) => b - a);
        setEnrollmentData(parsedData);
        setYears(sortedYears);

        const currentYear = new Date().getFullYear();
        setSelectedYear(sortedYears.includes(currentYear) ? currentYear : sortedYears[0]);
      } catch (error) {
        console.error('Error fetching enrollment data', error);
      } finally {
        setLoading(false); // Set loading to false after data is fetched
      }
    };

    fetchEnrollmentData();
  }, []);

  const handleYearChange = (event: SelectChangeEvent<number>) => {
    setSelectedYear(Number(event.target.value));
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#64748b',
          font: {
            size: 16,
            family: 'Arial', 
          },
        },
      },
      title: {
        display: false,
      },
      datalabels: {
        display: false,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Months', 
          color: '#64748b',
          font: {
            size: 14,
            family: 'Arial',
          },
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 12,
          },
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.2)', 
          display: false,
        },
      },
      y: {
        title: {
          display: true,
          text: 'Number of Candidates', 
          color: '#64748b',
          font: {
            size: 14,
            family: 'Arial',
          },
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 12,
          },
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.2)',
          
        },
      },
    },
  };

  const chartData = {
    labels: [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ],
    datasets: [
      {
        label: `Monthly Enrollment for ${selectedYear}`,
        data: selectedYear !== null ? enrollmentData[selectedYear] || Array(12).fill(0) : Array(12).fill(0),
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2,
        borderRadius: 8,
        hoverBackgroundColor: 'rgba(75, 192, 192, 1)',
        hoverBorderColor: 'rgba(153, 102, 255, 1)',
      },
    ],
  };

  return (
    <div
      className="bg-slate-100 dark:bg-slate-900 rounded-3xl border-4 border-gray-300 shadow-md p-6 mx-auto flex items-center justify-center"
      style={{ height: '500px', width: '100%' }}
    >
      <div className="w-full max-w-full h-full flex flex-col items-center justify-center mt-5">
        <Typography
          variant="h5"
          className="text-center dark:text-slate-200"
        >
          Monthly Enrollment of Candidates for {selectedYear}
        </Typography>

        <div className='mt-1'>
          <FormControl variant="standard" className="mb-4 w-36">
            <InputLabel id="year-select-label" className='dark:text-slate-100 text-slate-900'>Year</InputLabel>
            <Select
              labelId="year-select-label"
              id="year-select"
              value={selectedYear ?? ''}
              onChange={handleYearChange}
              label="Year"
              className="bg-gray-200 dark:bg-slate-900 text-slate-800 dark:text-slate-300 text-center border border-slate-500"
              MenuProps={{
                PaperProps: {
                  style: {
                    backgroundColor: '#e2e8f0',
                  },
                },
              }}
            >
              {years.map((year) => (
                <MenuItem key={year} value={year} className='dark:bg-slate-400 dark:text-slate-900'>
                  {year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        <div className="h-flex sm:h-full w-full mt-10">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <Bar data={chartData} options={options} />
          )}
        </div>
      </div>
    </div>
  );
};

export default MonthlyEnrollmentBarChart;
