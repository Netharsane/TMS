//Progress - ManageCompletedTraining (Edit Assessment) - ViewAssessment (Change Assessment) - ChangeAssessment
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AssessmentIcon from '@mui/icons-material/Assignment';
import { fetchAssessments } from '../Services/api'; 
import LoadingSpinner from '../Components/LoadingSpinner';
import { useLocation } from 'react-router-dom';
import SearchBar from '../Components/SearchBar';

interface QuestionOption {
  OID: number;
  OTEXT: string;
}

interface Question {
  QID: number;
  QTEXT: string;
  Options: QuestionOption[];
}

interface Assessment {
  AID: number;
  ANAME: string;
  ADESCRIPTION: string;
  Questions: Question[];
}

export interface AssessmentResponse {
  output: Assessment[];
}

const ChangeLoadAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [filteredAssessments, setFilteredAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [trainerId, setTrainerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const location = useLocation();
  const { TrainingID } = location.state || {};

  const handleCardClick = (id: number) => {
    navigate(`/load_assessment_questions/${id}`, { state: { AssessmentID: id , TrainingID: TrainingID } });
  };

  useEffect(() => {
    const loadAssessments = async () => {
      if (!trainerId) {
        console.error("No trainerId found in session.");
        setLoading(false);
        return;
      }

      try {
        const data: AssessmentResponse = await fetchAssessments(trainerId);

        const groupedAssessments = data.output.reduce<Assessment[]>((acc: Assessment[], assessment: Assessment) => {
          const existing = acc.find(item => item.AID === assessment.AID);
          if (existing) {
            existing.Questions.push(...assessment.Questions);
          } else {
            acc.push({
              AID: assessment.AID,
              ANAME: assessment.ANAME,
              ADESCRIPTION: assessment.ADESCRIPTION,
              Questions: [...assessment.Questions]
            });
          }
          return acc;
        }, []);

        setAssessments(groupedAssessments);
        setFilteredAssessments(groupedAssessments);
      } catch (error) {
        console.error('Error fetching assessments:', error);
      } finally {
        setLoading(false);
      }
    };

    const storedTrainerId = sessionStorage.getItem('trainerId');
    if (storedTrainerId) {
      setTrainerId(storedTrainerId);
    }

    loadAssessments();
  }, [trainerId]);

  useEffect(() => {
    setFilteredAssessments(
      assessments.filter(assessment =>
        assessment.ANAME.toLowerCase().includes(searchQuery)
      )
    );
  }, [searchQuery, assessments]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-10 mt-8">
      <h1 className="text-4xl font-semibold text-center mb-2 text-gray-900 dark:text-gray-300 p-2">
        All assessments
      </h1>
      <div className="w-1/5 ml-auto mb-8">
        <SearchBar onSearch={setSearchQuery} />
      </div>
      <div className="text-2xl font-semibold text-blue-900 dark:text-blue-700 p-8">
        Select Assessment for Training ID :  {TrainingID}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
        {filteredAssessments.map((assessment) => (
          <div
            key={assessment.AID}
            className="min-h-[180px] flex flex-col items-center justify-center shadow-md transition-transform duration-200 ease-in-out bg-gradient-to-br from-gray-300 via-indigo-100 to-white dark:from-gray-600 dark:via-indigo-300 dark:to-slate-900 rounded-xl hover:scale-105 hover:bg-gradient-to-br hover:from-slate-400 hover:to-grey-500 dark:hover:from-slate-800 dark:hover:via-indigo-400 dark:hover:to-slate-700 hover:shadow-lg border border-gray-300 p-2 cursor-pointer"
            onClick={() => handleCardClick(assessment.AID)}
          >
            <button className="bg-yellow-400 text-white p-2 rounded-full mb-2 hover:bg-orange-400">
              <AssessmentIcon />
            </button>
            <div className="text-center flex-grow p-5">
              <h6 className="text-lg font-bold dark:text-slate-200">{assessment.ANAME}</h6>
              <p className="text-gray-600 dark:text-gray-300 text-sm">{assessment.ADESCRIPTION}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );  
};

export default ChangeLoadAssessment;