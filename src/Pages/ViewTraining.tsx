// Trainings
import { useEffect, useState } from 'react';
import Table from '../Components/Tables/Table';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../Components/Button';
import { TrainingWithAttendanceConfirmation } from '../Services/api';
import LoadingSpinner from '../Components/LoadingSpinner'; 
import { Eye } from "lucide-react"; 

interface TrainingDetails {
  [key: string]: any; 
}

interface Candidate {
  id: number;
  candidate_name: string;
  nic: string;
  mobile: string;
  email: string;
  designation: string;
  attendance: string;
  cds1: string;
  avo: string;
  cds2: string;
  code: string;
  appointment_date: string;
  confirmationStatus: string; 
  rejectionReason: string; 
}


const ViewTraining = () => {
  const { TrainingID } = useParams();
  const navigate = useNavigate();
  const [trainingDetails, setTrainingDetails] = useState<TrainingDetails | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

   // Mapping custom labels for training details
   const trainingDetailsLabels: { [key: string]: string } = {
    TrainingID: 'Training ID',
    Location: 'Location / Link',
    TrainerID: 'Trainer ID',
    AID: 'Assessment ID',
    
  };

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
    { label: 'Appointment Date', field: 'AppointmentDate' },
    { label: 'Confirmation Status', field: 'confirmationStatus' }, 
    { label: 'Rejection Reason', field: 'rejectionReason' }, 
  ];
  

  useEffect(() => {
    if (TrainingID) {
      const fetchTrainingDetails = async () => {
        try {
          const data = await TrainingWithAttendanceConfirmation(TrainingID);
          console.log('Fetched Data:', data); // Log the data structure
          const { trainingDetails = {}, candidates = [] } = data;
  
          // Map the candidates to include confirmation status and rejection reason
          const updatedCandidates = candidates.map((candidate: any) => ({
            ...candidate,
            confirmationStatus: candidate.ConfirmationStatus || 'N/A',
            rejectionReason: candidate.RejectionReason || ''
          }));
  
          setTrainingDetails(trainingDetails);
          setCandidates(updatedCandidates);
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
          {trainingDetails && Object.entries(trainingDetails).map(([key, value]) => {
              const customLabel = trainingDetailsLabels[key] || key.replace(/([A-Z])/g, ' $1'); // Use custom label or fallback to default key formatting
              return (
                <div key={key} className="mb-4 px-4">
                  <div className='flex' >
                    <label className="block mb-1 capitalize">{customLabel}</label>
                    {key === 'AID' && (
                      <Eye
                        className="text-blue-500 cursor-pointer ml-8 "
                        onClick={handleAssessment}
                      />
                    )}
                  </div>
                  <p className="bg-gray-100 p-2 rounded-md shadow-sm dark:bg-slate-800">{String(value)}</p>
                </div>
              );
            })}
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
        </div>
      </div>

      <div className="flex justify-end space-x-4 mt-6">
        <Button onClick={() => navigate('/trainings')}>Back to Trainings</Button>
        <Button onClick={() => navigate(`/view_training/${TrainingID}/attendance/${TrainingID}`,{state: { trainingname: trainingDetails?.TrainingName },} )}>Attendance</Button>
      </div>
    </div>
  );
};

export default ViewTraining;
