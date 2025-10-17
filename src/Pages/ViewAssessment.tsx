//Progress - ManageCompletedTraining (Edit Assessment)
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Typography, FormControlLabel, Radio, RadioGroup, Checkbox } from '@mui/material';
import { viewAssessmentById } from '../Services/api';
import Button from '../Components/Button';
import { useNavigate } from 'react-router-dom';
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

const QuestionBox = ({ children }: { children: React.ReactNode }) => (
  <div className="my-6 mx-10 p-6 rounded-xl dark:text-slate-200 shadow-lg bg-gradient-to-br from-white to-slate-200 dark:from-slate-700 dark:to-slate-900 transition-transform duration-200 ease-in-out hover:scale-105">
    {children}
  </div>
);

const ViewAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const location = useLocation();
  const { AID, TrainingID } = location.state || {};
  const [assessmentName, setAssessmentName] = useState<string>('');
  const [assessmentDescription, setAssessmentDescription] = useState<string>('');
  const [allocatedTime, setAllocatedTime] = useState<number | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!AID) return;
      try {
        const data = await viewAssessmentById(AID);
        if (data && data.output.length > 0) {
          const firstAssessment = data.output[0];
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
    <div className="flex justify-center bg-slate-100 dark:bg-slate-900">
    <div className='bg-slate-50 dark:bg-slate-800 p-10 mx-20 my-10 w-2/3 shadow-md rounded-lg '>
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
              <h4 className="text-5xl font-bold text-slate-900 dark:text-slate-300">
                {assessmentName}
              </h4>
            </div>
      
            <div className="mt-5 flex items-center gap-2 p-2 ">        
              <Typography variant="h6" className="text-slate-900 dark:text-slate-200">
                Training ID:
              </Typography>
              <Typography variant="h6" className="text-blue-400 dark:text-blue-700 mb-2">
                {TrainingID}
              </Typography>
              </div>

      <div className=" flex gap-2 p-2 ">        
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
        
        <div className="flex justify-end mt-8">
         <Button  onClick={() => navigate("/change_assessment", {state: { TrainingID }})}  className="mr-3 mb-5"> Change Assessment</Button>
        </div> 
      </div>
    </div>
    </div>
  );
};
export default ViewAssessment;