//Progress - ManageCompletedTraining (Edit Assessment) - ViewAssessment (Change Assessment) - ChangeAssessment(Load Assessment) - LoadAssessment
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {Container, Box, Typography, FormControlLabel, Radio, RadioGroup, Checkbox } from '@mui/material';
import { styled } from '@mui/system';
import { viewAssessmentById,updateTrainingAID } from '../Services/api';
import Button from '../Components/Button';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { Timer } from 'lucide-react';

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

const QuestionBox = styled(Box)({
  margin: '20px 0',
  padding: '20px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  background: 'linear-gradient(to bottom right, #ffffff, #f9f9f9)',
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'scale(1.02)',
  },
});

const LoadAssessmentQuestions: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const { id: assessmentId } = useParams<{ id: string;}>();
  const location = useLocation();
  const [allocatedTime, setAllocatedTime] = useState<number | null>(null);
  const [assessmentName, setAssessmentName] = useState<string>('');
  const { TrainingID } = location.state || {};
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!assessmentId) return;
      try {
        const data = await viewAssessmentById(assessmentId);
        if (data && data.output) {
          const firstAssessment = data.output[0];
          setAssessmentName(firstAssessment.ANAME);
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
  }, [assessmentId]);

  const handleAttachClick = async () => {
    if (assessmentId && TrainingID) {
      try {
        const response = await updateTrainingAID(TrainingID, assessmentId);
        console.log('Assessment successfully updated:', response);
        setShowPopup(true);
        navigate(`/manage_completed_training/${TrainingID}`, { state: { AssessmentID: assessmentId } });
      } catch (error) {
        console.error(error);
        alert('Failed to update the assessment. Please try again.');
      }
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
                sx={{ marginTop: 2, padding: '8px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#f5f5f5' }}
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
              sx={{ marginTop: 2 }}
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
                  }              />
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
                sx={{ marginTop: 2 }}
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
    <Container maxWidth="md">
      <div className="mt-5 z-10 flex items-center gap-2 p-2 rounded-lg shadow-md w-fit ml-auto">        
        <Timer className="text-lg text-gray-700" /> :
        <Typography
          variant="h6"
          className={`font-bold text-xl text-blue-600 p-2 rounded-lg inline-block mt-2 text-center`}
        >
          {allocatedTime ? `${allocatedTime} minutes` : 'Not specified'}
        </Typography>
      </div>
      <Box sx={{ textAlign: 'center', mt: 4, mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" className="text-gray-800">
          {assessmentName}
        </Typography>
      </Box>
      <h2 className="text-blue-800 font-semibold ml-10">
        Assign this assessment to Training ID {TrainingID}
      </h2>
      <Box sx={{ padding: 4 }}>
        {questions.length > 0 ? (
          questions.map((question) => renderQuestion(question))
        ) : (
          <Typography variant="body1">No questions available</Typography>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
          <Button onClick={handleAttachClick} className="ml-2">
            Update Assessment
          </Button>
        </Box>
      </Box>
      
      {/* Success Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-green-600">Success</h3>
            <p>Assessment updated successfully!</p>
            <div className="flex justify-end mt-4">
              <Button onClick={() => setShowPopup(false)}>OK</Button>
            </div>
          </div>
        </div>
      )}  
    </Container>
  );
};
export default LoadAssessmentQuestions;