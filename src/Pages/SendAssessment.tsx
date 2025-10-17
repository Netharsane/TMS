//Progress - ManageCompletedTraining (Send Assessment)
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Typography, FormControlLabel, Radio, RadioGroup, Checkbox } from '@mui/material';
import { viewAssessmentById, sendEmailToCandidate, getProgressById } from '../Services/api';
import Button from '../Components/Button';
import { Timer } from 'lucide-react';
import { Snackbar, Alert } from '@mui/material';

type OptionType = {
  OID: string | number; 
  OTEXT: string;
};

type QuestionType = {
  QID: string;
  QTEXT: string;
  QTYPE: string; 
  Options: OptionType[];
};

const QuestionBox = ({ children }: { children: React.ReactNode }) => (
  <div className="my-6 mx-10 p-6 rounded-xl dark:text-slate-200 shadow-lg bg-gradient-to-br from-white to-slate-100 dark:from-slate-700 dark:to-slate-900 transition-transform duration-200 ease-in-out hover:scale-105">
    {children}
  </div>
);

interface Candidate {
  TrainingID: number;
  CandidateID: string;
  Name: string;
  nic: string;
  mobile: string;
  email: string;
}

const SendAssessment: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const location = useLocation();
  const { AID, TrainingID } = location.state || {};
  const [showPopup, setShowPopup] = useState(false);
  const [assessmentName, setAssessmentName] = useState<string>('');
  const [assessmentDescription, setAssessmentDescription] = useState<string>('');
  const [allocatedTime, setAllocatedTime] = useState<number | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const CandidateColumns = [
    { label: 'ID', field: 'CandidateID' },
    { label: 'Candidate Name', field: 'Name' },
    { label: 'NIC', field: 'NIC' },
    { label: 'Mobile', field: 'Mobile' },
    { label: 'Email', field: 'Email' },
  ];

  const toggleCandidateSelection = (candidateID: string) => {
    setSelectedCandidates((prevSelected) =>
      prevSelected.includes(candidateID)
        ? prevSelected.filter((id) => id !== candidateID)
        : [...prevSelected, candidateID]
    );
  };
    
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!AID) return;
      try {
        const data = await viewAssessmentById(AID);
        if (data && data.output.length > 0) {
          const firstAssessment = data.output[0]; // Get first assessment's details
          setAssessmentName(firstAssessment.ANAME);
          setAssessmentDescription(firstAssessment.ADESCRIPTION);
          setAllocatedTime(firstAssessment.ALLOCATEDTIME); 
          const questionMap: { [key: string]: QuestionType } = {};
    
          data.output.forEach((assessment: any) => {
            assessment.Questions.forEach((question: any) => {
              if (!questionMap[question.QID]) {
                questionMap[question.QID] = {
                  QID: question.QID,
                  QTEXT: question.QTEXT,
                  QTYPE: question.QTYPE, 
                  Options: [...question.Options],
                };
              } else {
                questionMap[question.QID].Options = [
                  ...questionMap[question.QID].Options,
                  ...question.Options,
                ];
              }
            });
          });    
          setQuestions(Object.values(questionMap));
        }
      } catch (error) {
        console.error('Error fetching assessment:', error);
      }
    };
    fetchQuestions();
  }, [AID]);

  useEffect(() => {
    if (TrainingID) {
      const fetchTrainingDetails = async () => {
        try {
          const data = await getProgressById(TrainingID);
          const { candidates = [] } = data;
          setCandidates(candidates);
        } catch (error) {
          console.error('Error fetching training details:', error);
        } finally {
        }
      };

      fetchTrainingDetails();
    }
  }, [TrainingID]);

  // Ensure that AID and TrainingID are valid
  const handleSendEmail = async () => {
    if (!AID || !TrainingID) {
      console.error('Missing AssessmentID or TrainingID');
      return;
    }
  
    if (selectedCandidates.length === 0) {
      setSnackbarMessage('Please select at least one candidate to send the assessment.');
      setSnackbarOpen(true);
      return;
    }
    
    try {
      const response = await sendEmailToCandidate(TrainingID, AID, selectedCandidates);
      console.log('Email sent successfully:', response);
      setShowPopup(true);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }; 

  const renderQuestion = (question: QuestionType) => {
    switch (question.QTYPE) {
      case 'open_ended':
        return (
          <QuestionBox key={question.QID}>
            <Typography variant="h6" component="h2">
              {question.QTEXT}
            </Typography>
            <Typography
              variant="body1"
              color="textSecondary"
              className="mt-4 py-2 px-5 border border-slate-300 dark:border-slate-500 rounded bg-gray-100 dark:bg-gray-900 dark:text-slate-400"
            >
              Enter your answer.
            </Typography>
          </QuestionBox>
        );
    
      case 'multiple_choice':
        return (
          <QuestionBox key={question.QID}>
            <Typography variant="h6" component="h2">
              {question.QTEXT}
            </Typography>
            <RadioGroup
              aria-label={`question-${question.QID}`}
              name={`question-${question.QID}`}
              className="mt-4 ml-2"
            >
              {question.Options.map((option) => (
                <FormControlLabel
                  key={option.OID}
                  value={option.OTEXT }
                  control={<Radio disabled sx={{ color: 'inherit', '&.Mui-disabled': { color: 'inherit' } }} />}
                  label={
                    <Typography sx={{ color: 'inherit' }}>
                      {option.OTEXT}
                    </Typography>
                  }              
                />
              ))}
            </RadioGroup>
          </QuestionBox>
        );
    
      case 'checkbox':
        return (
          <QuestionBox key={question.QID}>
            <Typography variant="h6" component="h2">
              {question.QTEXT}
            </Typography>
              {question.Options.map((option) => (
                <FormControlLabel
                  key={option.OID}
                  control={
                    <Checkbox
                      disabled
                      sx={{
                        color: 'inherit',
                        '&.Mui-disabled': { color: 'inherit' }, 
                      }}
                    />
                  }
                  label={
                    <Typography sx={{ color: 'inherit' }}>
                      {option.OTEXT}
                    </Typography>
                  }
                    className="mt-4"
                />
              ))}
          </QuestionBox>
        );
          
      default:
        return (
          <QuestionBox key={question.QID}>
            <Typography variant="body1" color="textSecondary">
              Unsupported question type.
            </Typography>
          </QuestionBox>
      );
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-800 p-10 my-10 mx-auto max-w-5xl rounded-lg">
      {/* Timer Section */}
      <div className="mt-5 z-10 flex items-center gap-2 p-2 rounded-lg shadow-md w-fit ml-auto bg-slate-100 dark:bg-slate-900 dark:text-slate-200">        
        <Timer className="text-lg text-gray-700 dark:text-gray-200" /> :
          <Typography
            variant="h6"
            className={`font-bold text-xl text-blue-600 bg-slate-200 dark:bg-slate-800 p-2 rounded-lg inline-block mt-2 text-center`}
          >
            {allocatedTime ? `${allocatedTime} minutes` : 'Not specified'}
          </Typography>
      </div>

      {/* Assessment Title & Assessment Description */}
      <div className="text-center mt-6 mb-8">
        <h4 className="text-4xl font-bold text-slate-900 dark:text-slate-300">
          {assessmentName}
        </h4>
      </div>

      <div className="mt-5 flex items-center gap-2 p-2 ">        
        <Typography variant="h6" className="text-slate-900 dark:text-slate-200 font-semibold ">
          Description:
        </Typography>
        <Typography variant="h6" className="text-blue-400 dark:text-blue-700 mb-4 ">
          {assessmentDescription}
        </Typography>
      </div>
      
      <div className="p-10">
        {questions.length > 0 ? (
          questions.map((question) => renderQuestion(question))
        ) : (
          <p className="text-base">No questions available</p>
        )}
        <div className="p-6 mt-20 bg-slate-100 dark:bg-slate-900 shadow-lg rounded-lg dark:text-gray-300">
          <h2 className="text-2xl font-bold mb-6 text-center dark:text-slate-200">Candidates</h2>
          <div className="overflow-x-auto">
            {candidates.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'>Select</th>
                    {CandidateColumns.map((col) => (
                      <th key={col.field} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-gray-600">
                  {candidates.map((candidate) => (
                    <tr key={candidate.CandidateID}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Checkbox 
                          checked={selectedCandidates.includes(candidate.CandidateID)}
                          onChange={() => toggleCandidateSelection(candidate.CandidateID)}
                        />
                      </td>
                      {CandidateColumns.map((col) => (
                        <td key={col.field} className="px-6 py-4 whitespace-nowrap">
                          {candidate[col.field as keyof Candidate]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No candidates attached to this training.</p>
            )}
          </div>
        </div>
        
        <div className="flex justify-end mt-8">
          <Button onClick={handleSendEmail} className="ml-2">
            Send
          </Button>
        </div> 

        {/* Success Popup */}
        {showPopup && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold text-green-600">Success</h3>
              <p>Assessment have been sent successfully!</p>
              <div className="flex justify-end mt-4">
                <Button onClick={() => setShowPopup(false)}>OK</Button>
              </div>
            </div>
          </div>
        )}  

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity="warning"
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </div>
    </div>
  );
};
export default SendAssessment;