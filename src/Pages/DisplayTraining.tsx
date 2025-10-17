// Trainings - EditTrainings - email
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { displayTrainingById } from '../Services/api';
import LoadingSpinner from '../Components/LoadingSpinner';

interface TrainingDetails {
  [key: string]: any;
}

const DisplayTraining = () => {
  const { TrainingID } = useParams();
  const [trainingDetails, setTrainingDetails] = useState<TrainingDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fieldsToDisplay = [
    'TrainingID', 
    'TrainingName', 
    'StartDate',
    'EndDate',
    'Description',
    'AdminInstruction',
    'TrainerName',  
    'TrainingType',
    'Format', 
    'Location',
    'Channel',
    'Zone',
    'Region',
    'Branch'
  ];

  useEffect(() => {
    if (TrainingID) {
      const fetchTrainingDetails = async () => {
        try {
          const data = await displayTrainingById(TrainingID);
          console.log('Fetched Data:', data); 
          const { trainingDetails = {}} = data;
          setTrainingDetails(trainingDetails);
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

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="min-h-screen p-6 bg-gray-100 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-md rounded-lg p-8">
        <h1 className="text-4xl font-bold mb-6 text-center dark:text-white">Training Details</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
          {fieldsToDisplay.map((field) => (
            <div key={field} className="flex flex-col">
              <span className="text-gray-500 dark:text-gray-400 font-medium">{field.replace(/([A-Z])/g, ' $1')}</span>
              <p className="bg-gray-100 dark:bg-gray-700 py-3 px-4 rounded-md shadow-inner text-gray-800 dark:text-gray-200">
                {trainingDetails?.[field] || 'N/A'}
              </p>
            </div>
          ))}
        </div>

        {trainingDetails?.TrainerRemark && (
          <div className="mt-10 bg-slate-50 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold text-blue-700 dark:text-blue-300 mb-8">Trainer Remarks</h2>
            <div className="bg-slate-100 p-5 rounded-md shadow-sm dark:bg-slate-800">
             <p className="text-gray-800 dark:text-gray-200">{trainingDetails.TrainerRemark}</p>
            </div>
         </div>
        )}
      </div>
    </div>
  );
};

export default DisplayTraining;