// Candidates
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCandidateById } from '../Services/api'; 
import Button from '../Components/Button';
import LoadingSpinner from '../Components/LoadingSpinner'; 

interface Detail {
  label: string;
  value: string;
}

const ViewCandidate: React.FC = () => {
  const navigate = useNavigate();
  const { CandidateID } = useParams<{ CandidateID: string }>();
  const [candidateDetails, setCandidateDetails] = useState<Detail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const getCandidateNameFromDetails = (details: Detail[]): string => {
    const nameDetail = details.find(d => d.label.toLowerCase() === 'name');
    return nameDetail ? nameDetail.value : 'N/A';
  };  

  useEffect(() => {
    const fetchCandidateDetails = async () => {
      if (!CandidateID) {
        setError('Candidate ID is missing.');
        setLoading(false);
        return;
      }
      console.log('Fetching details for CandidateID:', CandidateID);

      try {
        const response = await getCandidateById(CandidateID);

        console.log('API Response:', response);
        if (response.Status === 'Success') {
          const details: Detail[] = Object.keys(response.candidateDetails).map(key => ({
            label: key,
            value: response.candidateDetails[key] || 'N/A'
          }));
          setCandidateDetails(details);
        } else {
          setError('Candidate not found.');
        }
      } catch (err) {
        console.error('Error fetching candidate details:', err);
        setError('Error fetching candidate details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateDetails();
  }, [CandidateID]);

  if (loading) return <LoadingSpinner />; 
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="min-h-screen flex flex-col justify-between p-8 bg-gray-100 dark:bg-gray-800 rounded-md">
      <div>
        <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300 max-w-4xl mx-auto">
          <h2 className="text-3xl font-semibold mb-6 text-center dark:text-slate-300 mt-5">Candidate Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidateDetails.map((detail, index) => (
              <div key={index} className="mb-4 px-2">
                <label className="block mb-2 font-medium">{detail.label}</label>
                <p className="bg-gray-100 py-2 px-5 rounded-md shadow-sm dark:bg-slate-800 mx-2">{detail.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className='flex justify-end space-x-3 mt-5 max-w-4xl mx-auto'>
      <Button
        onClick={() => navigate(`/view_feedbacki/${CandidateID}`, { state: { candidateName: getCandidateNameFromDetails(candidateDetails) } })}
        className="ml-2"
      >
        View Feedbacks
      </Button>

        <Button 
          onClick={() => navigate(`/view_candidate/${CandidateID}/view_attendancei/${CandidateID}`, { state: { candidateName: getCandidateNameFromDetails(candidateDetails) } })} 
          className='ml-2'>
          View Attendance
        </Button>
      </div>
    </div>
  );
};

export default ViewCandidate;