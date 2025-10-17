// Admin Dashboard, TrainerDashboard, ZonalManagerDashboard
import React, { Dispatch, SetStateAction, useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { IconButton, useMediaQuery, Tooltip } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { getTrainingsByStartDate, getStartDates } from '../Services/api';
import './MyDatePicker.css';

interface CalendarProps {
  startDate: Date | null;
  setStartDate: Dispatch<SetStateAction<Date | null>>;
}

const MyDatePicker: React.FC<CalendarProps> = ({ startDate, setStartDate }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [trainingsForDate, setTrainingsForDate] = useState<any[]>([]);
  const [highlightedDates, setHighlightedDates] = useState<string[]>([]);
  const [showTrainings, setShowTrainings] = useState(false);
  const isDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

  useEffect(() => {
    const fetchHighlightedDates = async () => {
      try {
        const response = await getStartDates();
        const dates = response.map((date: any) => date.StartDate);
        setHighlightedDates(dates);
      } catch (error) {
        console.error('Error fetching start dates:', error);
      }
    };

    fetchHighlightedDates();
  }, []);

  const handleDateChange = async (date: Date | null) => {
    setStartDate(date);
    setSelectedDate(date ?? null);
    setShowTrainings(false);
    if (date) {
      try {
        const dateStr = date.toISOString().split('T')[0];
        const trainings = await getTrainingsByStartDate(dateStr);
        if (trainings.Status === 'Success') {
          setTrainingsForDate(trainings.trainingDetails);
        } else {
          setTrainingsForDate([]);
        }
        setShowTrainings(true);
      } catch (error) {
        console.error('Error fetching trainings:', error);
        setTrainingsForDate([]);
      }
    } else {
      setShowTrainings(false);
    }
  };

  const isTrainingDay = (date: Date) => {
    return trainingsForDate.some((training) => {
      const trainingDate = new Date(training.StartDate);
      return areDatesEqual(trainingDate, date);
    });
  };

  const areDatesEqual = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

 const dayClassName = (date: Date) => {
  let classes = '';
  const nextDateStr = new Date(date);
  nextDateStr.setDate(date.getDate() + 1);
  const isDayAfterHighlighted = highlightedDates.includes(nextDateStr.toISOString().split('T')[0]);

  if (isDayAfterHighlighted) {
    classes += 'day-after-highlighted-date ';
  }

  if (isTrainingDay(date)) {
    if (areDatesEqual(date, startDate || new Date())) {
      classes += 'selected-training-date ';
    } else {
      classes += 'pre-selected-training-date '; 
    }
  }

  if (areDatesEqual(date, startDate || new Date()) && !isTrainingDay(date)) {
    classes += 'selected-start-date ';
  }

  if (areDatesEqual(date, new Date())) {
    classes += ' today-date ';
  }

  if (date < new Date()) {
    classes += 'past-date ';
  } else if (date > new Date() && !startDate) {
    classes += 'future-date ';
  }

  return classes.trim();
};

  const renderDayContents = (day: number, date: Date | undefined) => {
    if (date && isTrainingDay(date)) {
      const training = trainingsForDate.find((t) => areDatesEqual(new Date(t.StartDate), date));
      return (
        <Tooltip title={training ? training.TrainingName : ''} arrow>
          <span className="training-day">{day}</span>
        </Tooltip>
      );
    }
    return <span>{day}</span>;
  };

  return (
    <div className="container mx-auto w-full p-4">
      <div className="flex flex-col sm:flex-row sm:space-x-0 space-y-4 sm:space-y-0">
        {/* Calendar */}
        <div className="calendar-container w-full sm:w-1/2 p-5">
        <DatePicker
            selected={startDate}
            onChange={handleDateChange}
            className={`w-full border p-2  rounded-md ${
              isDarkMode
                ? 'bg-slate-800 text-white border-gray-600 focus:ring-gray-500'
                : 'bg-white text-black border-gray-300 focus:ring-blue-300'
            }`}
            calendarClassName="bg-slate-100 text-black border-slate-400 border-2 shadow-lg  dark:bg-slate-700 dark:text-white mb-5 p-1 border dark:border-slate-200"
            dateFormat="dd/MM/yyyy"
            inline
            dayClassName={dayClassName}
            renderDayContents={(day, date) => renderDayContents(day, date)}
          />
        </div>

        {/* Training Details */}
        {showTrainings && selectedDate && (
          <div className='w-full flex justify-start'>
            <div className="training-details-container w-full sm:w-2/3 border bg-slate-100 text-black border-slate-400 dark:bg-slate-900 dark:text-white p-4 rounded-md shadow-md relative max-h-96 overflow-y-auto">
              <IconButton
                onClick={() => setShowTrainings(false)}
                color="primary"
                sx={{
                  position: 'absolute',
                  top: 10,  
                  right: 10, 
                  zIndex: 10, 
                }}
              >
                <CloseIcon />
              </IconButton>
              <h3 className="text-xl font-bold mb-4">Scheduled Trainings:</h3>
              {trainingsForDate.length > 0 ? (
                  <ul className="space-y-5 mx-2">
                    {trainingsForDate.map((training, index) => (
                      <li key={index} className="py-3 px-5 rounded-md bg-slate-200 dark:bg-slate-700">
                        <div className="text-teal-600 text-lg font-semibold">
                          {training.TrainingName}
                        </div>
                        <p className="mt-1 mx-2 text-sm text-gray-700 dark:text-slate-300">
                          <strong>Start Date:</strong> {training.StartDate}
                        </p>
                        <p className="text-sm mx-2 text-gray-700 dark:text-slate-300">
                          <strong>End Date:</strong> {training.EndDate}
                        </p>
                        <p className="text-sm mx-2 text-gray-700 dark:text-slate-300">
                          <strong>Training Type:</strong> {training.TrainingType}
                        </p>
                        <p
                          className={`text-sm mx-2 font-medium ${
                            training.Status === 'Completed'
                              ? 'text-green-600'
                              : training.Status === 'In Progress'
                              ? 'text-yellow-600'
                              : training.Status === 'Scheduled'
                              ? 'text-blue-600'
                              : training.Status === 'Cancelled'
                              ? 'text-red-600'
                              : 'text-gray-700 dark:text-slate-300'
                          }`}
                        >
                          <strong className='text-gray-700 dark:text-slate-300'>Status:</strong> {training.Status}
                        </p>

                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500">No trainings scheduled for this date.</p>
                )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDatePicker;