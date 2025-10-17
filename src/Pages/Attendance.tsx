// Training- ViewTrainings
import { useState, useEffect } from 'react';
import Table from '../Components/Tables/Table';
import DateRangeFilter from '../Components/DateRangeFilter';
import { useParams } from 'react-router-dom';
import { fetchAttendanceByTrainingId } from '../Services/api';
import { useLocation } from 'react-router-dom';

type AttendanceRecord = {
  AttendanceDate: string;
  CandidateName: string;
  AttendanceStatus: string;
};

const Attendance = () => {
  const { TrainingID } = useParams();
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [trainingName, setTrainingName] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const { trainingname } = location.state || {};

  useEffect(() => {
    const fetchAttendanceData = async () => {
      if (!TrainingID) {
        setError('No TrainingID provided in the URL.');
        return;
      }

      console.log('Fetching attendance for TrainingID:', TrainingID);

      try {
        const response = await fetchAttendanceByTrainingId(TrainingID);
        if (response.Status === 'Success' || response.Status.includes('No attendance')) {
          setTrainingName(response.TrainingName);
          setAttendanceRecords(response.attendanceRecords);
          setError(null);
        } else {
          console.error('Failed to fetch attendance data:', response.Status);
          setError(response.Status);
        }
      } catch (error) {
        console.error('Error fetching attendance data:', error);
        setError('Failed to fetch attendance data.');
      }
    };

    fetchAttendanceData();
  }, [TrainingID]);

  const filteredRecords = attendanceRecords.filter(record => {
    const attendanceDate = new Date(record.AttendanceDate);
    return (!startDate || attendanceDate >= startDate) && (!endDate || attendanceDate <= endDate);
  });

  const handleStartDateChange = (date: Date | null) => setStartDate(date);
  const handleEndDateChange = (date: Date | null) => setEndDate(date);

  const CandidateColumns = [
    { label: 'Date', field: 'AttendanceDate' },
    { label: 'Candidate Name', field: 'CandidateName' },
    { label: 'Attendance Status', field: 'AttendanceStatus' },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 bg-gray-100 dark:bg-gray-800 rounded-md">
      <div className="grid grid-cols-1 gap-5">
        <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300">
          <h2 className="text-xl font-semibold mb-6 text-center dark:text-slate-300">
            Attendance Records for training {trainingName || trainingname}
          </h2>
          {error && (
            <div className="text-red-500 text-center mb-4">
              {error}
            </div>
          )}
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={handleStartDateChange}
            onEndDateChange={handleEndDateChange}
          />
          <div className="overflow-x-auto mt-4">
            <Table columns={CandidateColumns} data={filteredRecords} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
