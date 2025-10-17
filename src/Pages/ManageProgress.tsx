//Progress
import React, { useEffect, useState } from 'react';
import Table from '../Components/Tables/Table';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../Components/Button';
import { getProgressById, markAttendance } from '../Services/api'; 
import LoadingSpinner from '../Components/LoadingSpinner';
import { Eye } from "lucide-react"; 

interface TrainingDetails {
  [key: string]: any;
}

interface Candidate {
  TrainingID: number;
  CandidateID: string; 
  Name: string;
  nic: string;
  mobile: string;
  email: string;
  designation: string;
  attendance: string;
  cds1: string;
  avo: string;
  cds2: string;
  code: string;
  ConfirmationStatus: string;
  appointment_date: string;
}

const ManageProgress: React.FC = () => {
  const { TrainingID } = useParams();
  const [trainingDetails, setTrainingDetails] = useState<TrainingDetails | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attendanceData, setAttendanceData] = useState<{ CandidateID: string; IsPresent: boolean }[]>([]); 
  const [showAttendanceForm, setShowAttendanceForm] = useState<boolean>(false); 
  const navigate = useNavigate();

  const CandidateColumns = [
    { label: 'ID', field: 'CandidateID' },
    { label: 'Candidate Name', field: 'Name' },
    { label: 'NIC', field: 'NIC' },
    { label: 'Mobile', field: 'Mobile' },
    { label: 'Email', field: 'Email' },
    { label: 'Designation', field: 'Designation' },
    { label: 'CDS1', field: 'CDS1' },
    { label: 'AVO', field: 'AVO' },
    { label: 'CDS2', field: 'CDS2' },
    { label: 'Code', field: 'Code' },
    { label: 'Confirmed', field: 'ConfirmationStatus' },
    { label: 'Appointment Date', field: 'AppointmentDate' },
  ];

  useEffect(() => {
  if (TrainingID) {
    const fetchTrainingDetails = async () => {
      setLoading(true);
      try {
        const data = await getProgressById(TrainingID);
        console.log('Fetched Data:', data); 
        const { trainingDetails = {}, candidates = [] } = data;
        setTrainingDetails(trainingDetails);
        setCandidates(candidates);        
        setAttendanceData(candidates.map((candidate: Candidate) => ({ 
          CandidateID: candidate.CandidateID, 
          IsPresent: false 
        }))); 
        
        setError(null);
      } catch (error) {
        console.error('Error fetching training details:', error);
        setError('Failed to fetch training details.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrainingDetails();
  }
}, [TrainingID]);

const handleAssessment = () => {
  if (trainingDetails && trainingDetails.AID) {
    const { AID } = trainingDetails; 
    navigate('/view_assessment_by_aid', { state: { TrainingID, AID } });
  } else {
    console.error("Assessment is not available to this training.");
  }
};

  const handleAttendanceChange = (candidateID: string) => {
    setAttendanceData(prevData =>
      prevData.map(candidate =>
        candidate.CandidateID === candidateID
          ? { ...candidate, IsPresent: !candidate.IsPresent } 
          : candidate
      )
    );
  };

  const handleMarkAttendance = async () => {
    const attendancePayload = { TrainingID: TrainingID as string, attendance: attendanceData };
    try {
      await markAttendance(attendancePayload); 
      alert('Attendance marked successfully!');
      setShowAttendanceForm(false);
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Failed to mark attendance.');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 bg-gray-100 dark:bg-gray-800 rounded-md">
      {error && (
        <div className="p-4 mb-4 bg-red-100 text-red-700 rounded-md">
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-5">
        <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300">
          <h2 className="text-xl font-semibold mb-6 text-center dark:text-slate-300">Training Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {trainingDetails && Object.entries(trainingDetails).map(([key, value]) => (
              <div key={key} className="mb-4 px-4 item-center">
                <div className='flex' >
                  <label className="block mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
                  {key === 'AID' && (
                    <Eye
                      className="text-blue-500 cursor-pointer ml-8 "
                      onClick={handleAssessment}
                    />
                  )}
                </div>
                <p className="bg-gray-100 p-2 px-5 rounded-md shadow-sm dark:bg-slate-800 flex-col">{String(value)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300">
          <h2 className="text-xl font-semibold mb-6 text-center dark:text-slate-300">Candidates</h2>
          <div className="overflow-x-auto">
            {candidates.length > 0 ? (
              <Table columns={CandidateColumns} data={candidates} />
            ) : (
              <p>No candidates attached to this training.</p>
            )}
          </div>
          <div className="flex justify-end mt-4">
            <Button 
              onClick={() => setShowAttendanceForm(true)}
            >
              Mark Attendance
            </Button>
          </div>
          {/* Attendance Form */}
          {showAttendanceForm && (
            <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg mt-6">
              <h2 className="text-xl font-semibold mb-4 text-center dark:text-slate-300">Mark Attendance</h2>
              <div className="flex flex-col space-y-4">
                {candidates.length === 0 ? (
                  <p>No candidates available to mark attendance.</p>
                ) : (
                  candidates.map(candidate => (
                    <div key={candidate.CandidateID} className="flex items-center">
                      <input
                        type="checkbox"
                        id={candidate.CandidateID}
                        checked={attendanceData.find(att => att.CandidateID === candidate.CandidateID)?.IsPresent || false}
                        onChange={() => handleAttendanceChange(candidate.CandidateID)}
                      />
                        <label htmlFor={candidate.CandidateID} className="ml-2">{candidate.Name}</label> 
                    </div>
                  ))
                )}
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={handleMarkAttendance}>Submit Attendance</Button>
                <Button onClick={() => setShowAttendanceForm(false)} className="ml-2">Cancel</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageProgress;