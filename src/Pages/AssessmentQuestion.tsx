//Progress - ManageCompletedTraining (Send Assessment) - SendAssessment - email - AssessmentLanguage
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, FormControlLabel, Radio, RadioGroup, Checkbox, TextField, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { styled } from '@mui/system';
import { viewAssessmentByAssessmentId, submitResults } from '../Services/api';
import Button from '../Components/Button';
import { Timer } from '@mui/icons-material';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

type OptionType = {
  OID: string | number;
  OTEXT: string;
};

type QuestionType = {
  QID: string;
  QTEXT: string;
  QTYPE: string;
  Options: OptionType[];
  CorrectAnswer: string;
};

const QuestionBox = styled(Box)(() => ({
  margin: '20px 0',
  padding: '20px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  background: 'linear-gradient(to bottom right, #ffffff, #f9f9f9)',
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'scale(1.02)',
  },
}));

const AssessmentQuestion: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [timer, setTimer] = useState<number>(0);
  const [marks, setMarks] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [incorrectAnswers, setIncorrectAnswers] = useState<any[]>([]);
  const { id: assessmentId, language } = useParams<{ id: string; language: string }>();
  const [assessmentName, setAssessmentName] = useState<string>('');
  const [openPopup, setOpenPopup] = useState<boolean>(false);
  const [assessmentDescription, setAssessmentDescription] = useState<string>('');
  const scorePercentage = ((marks / questions.length) * 100).toFixed(2);
  const [candidateId, setCandidateId] = useState<string | null>(null);
  const [trainingId, setTrainingId] = useState<string | null>(null);

  useEffect(() => {
    if (language && language !== 'English') {
      const translateElement = document.querySelector('#google_translate_element select');
      if (translateElement) {
        (translateElement as HTMLSelectElement).value = language === 'Tamil' ? 'ta' : 'si';
        translateElement.dispatchEvent(new Event('change'));
      }
    }
    return () => {
      const translateElement = document.querySelector('#google_translate_element select');
      if (translateElement) {
        (translateElement as HTMLSelectElement).value = 'en';
        translateElement.dispatchEvent(new Event('change'));
      }
    };
  }, [language]);

  useEffect(() => {
    const storedCandidateId = localStorage.getItem('candidateId');
    const storedTrainingId = localStorage.getItem('trainingId');
    console.log("Retrieved from localStorage:", { storedCandidateId, storedTrainingId });
    if (storedCandidateId && storedTrainingId) {
      setCandidateId(storedCandidateId);
      setTrainingId(storedTrainingId);
    } else {
      console.error("CandidateID or TrainingID is missing in localStorage");
    }
  }, []);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!assessmentId) return;
      try {
        const data = await viewAssessmentByAssessmentId(assessmentId);
        if (data && data.output.length > 0) {
          const firstAssessment = data.output[0];
          setAssessmentName(firstAssessment.ANAME);
          setAssessmentDescription(firstAssessment.ADESCRIPTION);
          setTimer(firstAssessment.ALLOCATEDTIME); 
        if (firstAssessment.ALLOCATEDTIME) {
          setTimer(firstAssessment.ALLOCATEDTIME * 60);
        }
          const questionMap: { [key: string]: QuestionType } = {};
          data.output.forEach((assessment: any) => {
            assessment.Questions.forEach((question: any) => {
              if (!questionMap[question.QID]) {
                questionMap[question.QID] = {
                  QID: question.QID,
                  QTEXT: question.QTEXT,
                  QTYPE: question.QTYPE,
                  CorrectAnswer: question.CORRECTANSWER,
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

  useEffect(() => {
    if (timer > 0 && !submitted) { 
      const interval = setInterval(() => {
        setTimer((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
  
      return () => clearInterval(interval);
    }
  }, [timer, submitted]); 

  const handleAssign = async () => {
    let totalMarks = 0;
    const incorrect: any[] = [];
    
    // Loop through the questions to check the answers
    questions.forEach((question) => {
      let userAnswer: any;
      if (question.QTYPE === 'multiple_choice') {
        userAnswer = document.querySelector(`input[name="question-${question.QID}"]:checked`);
        if (userAnswer && (userAnswer as HTMLInputElement).value === question.CorrectAnswer) {
          totalMarks += 1;
        } else if (!userAnswer) {
          incorrect.push({
            questionId: question.QID,
            userAnswer: 'No answer provided',
            correctAnswer: question.CorrectAnswer,
          });
        } else {
          incorrect.push({
            questionId: question.QID,
            userAnswer: (userAnswer as HTMLInputElement).value,
            correctAnswer: question.CorrectAnswer,
          });
        }
      }
  
      if (question.QTYPE === 'open_ended') {
        userAnswer = (document.querySelector(`#question-${question.QID}-input`) as HTMLInputElement)?.value;
        if (userAnswer && userAnswer.trim().toLowerCase() === question.CorrectAnswer.trim().toLowerCase()) {
          totalMarks += 1;
        } else if (!userAnswer || userAnswer.trim() === '') {
          incorrect.push({
            questionId: question.QID,
            userAnswer: 'No answer provided',
            correctAnswer: question.CorrectAnswer,
          });
        } else {
          incorrect.push({
            questionId: question.QID,
            userAnswer: userAnswer,
            correctAnswer: question.CorrectAnswer,
          });
        }
      }
  
      if (question.QTYPE === 'checkbox') {
        const selectedAnswers = Array.from(
          document.querySelectorAll(`input[name="question-${question.QID}"]:checked`)
        ).map((checkbox: any) => checkbox.value.trim());
        const correctAnswers = question.CorrectAnswer
          .split(',')
          .map((answer) => answer.trim());
        selectedAnswers.sort();
        correctAnswers.sort();
        const isCorrect =
          selectedAnswers.length === correctAnswers.length &&
          selectedAnswers.every((answer: string, index: number) => answer === correctAnswers[index]);
        if (isCorrect) {
          totalMarks += 1;
        } else if (selectedAnswers.length === 0) {
          incorrect.push({
            questionId: question.QID,
            userAnswer: 'No answer provided',
            correctAnswer: correctAnswers,
          });
        } else {
          incorrect.push({
            questionId: question.QID,
            userAnswer: selectedAnswers,
            correctAnswer: correctAnswers,
          });
        }
      }
    });
  
    setMarks(totalMarks);    
    const scorePercentage = ((totalMarks / questions.length) * 100).toFixed(2);
    setIncorrectAnswers(incorrect);
    setSubmitted(true);
    setOpenPopup(true);
    handleSubmitResults(scorePercentage); 
  };
  
   const handleSubmitResults = async (scorePercentage: string) => {
    if (!trainingId || !candidateId || assessmentId === undefined) {
      console.error("Missing required data", { trainingId, candidateId, assessmentId });
      return;
    }
    const marks = parseFloat(scorePercentage);
    try {
      const response = await submitResults(
        Number(trainingId),
        Number(candidateId),
        marks,
        Number(assessmentId)
      );
      console.log("Response:", response);
  
      if (response.Status === "Success") {
        // alert("Results submitted successfully!");
      } else {
        alert("Failed to submit results.");
      }
    } catch (error) {
      console.error("Error submitting results:", error);
      alert("An error occurred while submitting results.");
    }
  };
  
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
  };

  const renderQuestion = (question: QuestionType, index: number) => {
    return (
      <QuestionBox key={question.QID}>
        <Typography variant="h6" component="h2">
          {index + 1}. {question.QTEXT} 
        </Typography>
        
        {question.QTYPE === 'open_ended' && (
          <>
            <TextField
              id={`question-${question.QID}-input`}
              fullWidth
              variant="outlined"
              placeholder="Enter your answer"
              sx={{ marginTop: 1, marginLeft: 2, width:11/12 }}
              disabled={submitted}
            />
            {submitted && incorrectAnswers.some((incorrect) => incorrect.questionId === question.QID) && (
              <Typography 
                variant="body2" 
                color="error" 
                sx={{ 
                  marginTop: 2, 
                  marginLeft: 4,
                  marginRight: 4,
                  width:'100%',
                  maxWidth: '600px',
                  fontWeight: 'bold',
                  padding: '8px 28px',
                  borderRadius: '4px',
                  backgroundColor: '#f8d7da',
                  '&:hover': {
                    backgroundColor: '#f1b0b7',
                    cursor: 'pointer', 
                  },
                }}
              >
                Correct answer: {question.CorrectAnswer}
              </Typography>
            )}
          </>
        )}

        {question.QTYPE === 'multiple_choice' && (
          <RadioGroup
            aria-label={`question-${question.QID}`}
            name={`question-${question.QID}`}
            sx={{ marginTop: 1, marginLeft: 3 }}
          >
            {question.Options.map((option) => (
              <FormControlLabel
                key={option.OID}
                value={option.OTEXT}
                control={<Radio />}
                label={option.OTEXT}
                sx={{ marginTop: 0 }}
              />
            ))}
            {submitted && incorrectAnswers.some((incorrect) => incorrect.questionId === question.QID) && (
              <Typography 
                variant="body2" 
                color="error" 
                sx={{ 
                  marginTop: 2, 
                  marginLeft: 4,
                  marginRight: 4,
                  width:'100%',
                  maxWidth: '600px',
                  fontWeight: 'bold',
                  padding: '8px 28px',
                  borderRadius: '4px',
                  backgroundColor: '#f8d7da',
                  '&:hover': {
                    backgroundColor: '#f1b0b7',
                    cursor: 'pointer', 
                  },
                }}
              >
                Correct answer: {question.CorrectAnswer}
              </Typography>
            )}
          </RadioGroup>
        )}

        {question.QTYPE === 'checkbox' && (
          <>
            {question.Options.map((option) => (
              <FormControlLabel
                key={option.OID}
                control={<Checkbox />}
                label={option.OTEXT}
                value={option.OTEXT}
                name={`question-${question.QID}`}
                sx={{ display: 'block', marginTop: 1, marginLeft: 3  }}
                disabled={submitted}
              />
            ))}
            {submitted && incorrectAnswers.some((incorrect) => incorrect.questionId === question.QID) && (
              <Typography 
                variant="body2" 
                color="error" 
                sx={{ 
                  marginTop: 2, 
                  marginLeft: 4,
                  marginRight: 4,
                  width:'100%',
                  maxWidth: '600px',
                  fontWeight: 'bold',
                  padding: '8px 28px',
                  borderRadius: '4px',
                  backgroundColor: '#f8d7da',
                  '&:hover': {
                    backgroundColor: '#f1b0b7',
                    cursor: 'pointer', 
                  },
                }}
              >
                Correct answer: {question.CorrectAnswer}
              </Typography>
            )}
          </>
        )}

        {question.QTYPE === 'default' && (
          <Typography variant="body1" color="textSecondary">
            Unsupported question type.
          </Typography>
        )}
      </QuestionBox>
    );
  };

  return (
    <div className="p-2">
      {/* Timer Section */}
      <div className="sticky top-8 right-5 z-10 flex items-center gap-2 bg-slate-50 p-3 rounded-lg shadow-md w-fit ml-auto">        
        <Timer className={`text-lg ${timer <= 300 ? 'text-red-600' : 'text-gray-700 '}`} />
        <div className="text-slate-500"> 
          Time Left:
        </div> 
        <Typography
          variant="h6"
          className={`font-bold text-xl ${timer <= 300 ? 'text-red-500' : 'text-green-500'} bg-slate-200 p-2 rounded-lg inline-block mt-2 text-center`}
        >
          {formatTime(timer)}
        </Typography>
      </div>

      {/* Assessment Title */}
      <Box sx={{ textAlign: 'center', mt: 4, mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" className="text-gray-800">
          {assessmentName}
        </Typography>
      </Box>

      <div className="max-w-4xl mx-auto">
        {/* Assessment Description */}
        <div className="mt-5 flex items-center gap-2 p-1">        
          <Typography variant="h6" className="text-slate-900 font-semibold mb-4">
            Description:
          </Typography>
          <Typography variant="body2" className="text-blue-400 mb-4 ">
            {assessmentDescription}
          </Typography>
        </div>

        {/* Questions Section */}
        <div className="px-10 py-6 bg-white rounded-lg shadow-md border border-gray-300 mt-5">
          {questions.length > 0 ? (
            questions.map((question, index) => (
              <div key={question.QID}>
                {renderQuestion(question, index)} 
              </div>
            ))
          ) : (
            <Typography variant="body1">Loading</Typography>
          )}
          <div className="flex justify-end mt-4">
            <Button onClick={handleAssign} className="ml-2">
              Submit
            </Button>
          </div>
          
          {/* Marks Popup */}
          <Dialog 
            open={openPopup} 
            onClose={() => setOpenPopup(false)} 
            maxWidth="sm" 
            fullWidth 
            sx={{
              "& .MuiDialog-paper": {
                backgroundColor: "#E8F5E9", 
                borderRadius: "16px", 
                padding: "10px",
                boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)", 
              },
            }}
          >
            <DialogTitle 
              sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: "bold", color: "#2E7D32" }}
            >
              <CheckCircleIcon sx={{ color: "#2E7D32", fontSize: 32 }} />
              Assessment Completed!
            </DialogTitle>
            <DialogContent sx={{ textAlign: "center", p: 3 }}>
              <Typography  sx={{ mb: 2, textAlign: "left", ml:4 }} >
                Correct Answers: {marks} / {questions.length}
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="#5f9ea0">
                Your Score: {scorePercentage}%
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
                {incorrectAnswers.length > 0
                  ? `You missed ${incorrectAnswers.length} question(s). Keep practicing to improve your performance`
                  : "Congratulations, Great job! Keep practicing to improve your performance. You answered all questions correctly!"}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
              <Button onClick={() => setOpenPopup(false)}>
                Close
              </Button>
            </DialogActions>
          </Dialog>          
        </div>
      </div>
    </div>
  );
};

export default AssessmentQuestion;