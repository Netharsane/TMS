//Progress
import React, { useEffect, useState } from 'react';
import Table from '../Components/Tables/Table';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../Components/Button';
import { getProgressById, sendSurveyEmail } from '../Services/api'; 
import LoadingSpinner from '../Components/LoadingSpinner';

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
  marks: string;
}

const ManageCompletedTraining: React.FC = () => {
  const { TrainingID } = useParams();
  const navigate = useNavigate();

  const [trainingDetails, setTrainingDetails] = useState<TrainingDetails | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [isSurveySent, setIsSurveySent] = useState<boolean>(false);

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
    // { label: 'Confirmed', field: 'ConfirmationStatus' },
    { label: 'Appointment Date', field: 'AppointmentDate' },
    { label: 'Marks', field: 'Marks' },
  ];

  useEffect(() => {
    if (TrainingID) {
      const sentTrainings = JSON.parse(localStorage.getItem('sentSurveys') || '[]');
      setIsSurveySent(sentTrainings.includes(TrainingID));
    }
  }, [TrainingID]);

  useEffect(() => {
    if (TrainingID) {
      const fetchTrainingDetails = async () => {
        try {
          const data = await getProgressById(TrainingID);
          const { trainingDetails = {}, candidates = [] } = data;
          setTrainingDetails(trainingDetails);
          setCandidates(candidates);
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
  
  const handleIssueSurvey = async () => {
    if (isSending) return; 
    setIsSending(true); 
    try {
      const sentCandidates = new Set(); 
      for (const candidate of candidates) {
        if (!sentCandidates.has(candidate.CandidateID)) {
          await sendSurveyEmail(TrainingID!, candidate.CandidateID);
          sentCandidates.add(candidate.CandidateID); 
        }
      }
  
      setShowPopup(true); 
      const sentTrainings = JSON.parse(localStorage.getItem('sentSurveys') || '[]');
      localStorage.setItem('sentSurveys', JSON.stringify([...sentTrainings, TrainingID]));
      setIsSurveySent(true);
    } catch (error) {
      console.error('Error sending survey emails:', error);
    } finally {
      setIsSending(false);
    }
  };
  
  const handleIssueAssessment = () => {
    if (trainingDetails && trainingDetails.AID) {
      const { AID } = trainingDetails; 
      navigate('/send_assessment', { state: { TrainingID, AID } });
    } else {
      console.error("Assessment is not available to this training.");
    }
  };

  const handleAssessment = () => {
    if (trainingDetails && trainingDetails.AID) {
      const { AID } = trainingDetails; 
      navigate('/view_assessment', { state: { TrainingID, AID } });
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
            {trainingDetails && Object.entries(trainingDetails).map(([key, value]) => (
              <div key={key} className="mb-4 px-4">
                <label className="block mb-1 capitalize">
                  {key === 'AID' ? 'Assessment ID' : key === 'TrainingID' ? 'Training ID' :  key === 'TrainerID' ? 'Trainer ID' : key.replace(/([A-Z])/g, ' $1')}
                </label>
                <p className="bg-gray-100 p-2 rounded-md shadow-sm dark:bg-slate-800">{String(value)}</p>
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
        </div>
      </div>

      <div className="flex justify-end mt-4 gap-4">
        <Button
          className="text-blue-500 cursor-pointer ml-8 "
          onClick={handleAssessment}
        >
          Edit Assessment
        </Button>
        <Button onClick={handleIssueAssessment}>Issue Assessment</Button>
        <Button
          onClick={!isSurveySent && !isSending ? handleIssueSurvey : undefined}
          disabled={isSurveySent || isSending}
          className={`${
            isSurveySent
              ? 'opacity-50 cursor-not-allowed bg-gray-400'
              : 'opacity-100 hover:bg-blue-600 bg-blue-500'
          } text-white px-4 py-2 rounded-md`}
        >
          {isSurveySent ? "Survey Sent" : isSending ? "Sending..." : "Issue Survey"}
        </Button>
      </div>

      {/* Success Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-green-600">Success</h3>
            <p>Survey emails have been sent successfully!</p>
            <div className="flex justify-end mt-4">
              <Button onClick={() => setShowPopup(false)}>OK</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCompletedTraining;