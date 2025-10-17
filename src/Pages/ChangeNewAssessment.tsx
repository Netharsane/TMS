//Progress - ManageCompletedTraining (Edit Assessment) - ViewAssessment (Change Assessment) - ChangeAssessment
import React, { useState, useEffect } from 'react';
import Dropdown, { DropdownOption } from '../Components/Dropdown';
import Button from '../Components/Button';
import { useNavigate, useLocation } from 'react-router-dom';
import { createAssessment,getLastCreatedAssessmentId, updateTrainingAID } from '../Services/api';

interface Option {
  id: number;
  text: string;
}

interface Question {
  id: number;
  text: string;
  type: string;
  required: boolean;
  options: Option[];
  correctAnswer: string | string[];
}

const questionTypes: DropdownOption[] = [
  { label: 'Checkboxes', value: 'checkbox' },
  { label: 'Multiple Choice', value: 'multiple_choice' },
  { label: 'Open-ended', value: 'open_ended' },
];
const ChangeNewAssessment: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [assessmentName, setAssessmentName] = useState('');
  const [assessmentDescription, setAssessmentDescription] = useState('');
  const [allocatedTime, setAllocatedTime] = useState<number | string>('');
  const navigate = useNavigate();
  const location = useLocation();
  const { TrainingID } = location.state || {};

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { id: questions.length + 1, text: '', type: '', required: false, options: [], correctAnswer: ''  },
    ]);
  };

  const updateQuestionText = (id: number, text: string) => {
    setQuestions(
      questions.map((question) =>
        question.id === id ? { ...question, text } : question
      )
    );
  };

  const updateQuestionType = (id: number, type: string) => {
    setQuestions(
      questions.map((question) =>
        question.id === id ? { ...question, type } : question
      )
    );
  };
  
  const addOption = (questionId: number) => {
    setQuestions(
      questions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: [
                ...question.options,
                { id: question.options.length + 1, text: '' },
              ],
            }
          : question
      )
    );
  };

  const updateOptionText = (questionId: number, optionId: number, text: string) => {
    setQuestions(
      questions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.map((option) =>
                option.id === optionId ? { ...option, text } : option
              ),
            }
          : question
      )
    );
  };

  const deleteQuestion = (id: number) => {
    setQuestions(questions.filter((question) => question.id !== id));
  };

  const deleteOption = (questionId: number, optionId: number) => {
    setQuestions(
      questions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.filter((option) => option.id !== optionId),
            }: question
      )
    );
  };

  const updateCorrectAnswer = (questionId: number, correctAnswer: string | string[]) => {
    setQuestions(
      questions.map((question) =>
        question.id === questionId ? { ...question, correctAnswer } : question
      )
    );
  };

  const handleSave = async () => {
    if (!assessmentName || !assessmentDescription) {
      alert('Please fill out the assessment name and description.');
      return;
    }
    if (questions.some((q) => !q.text || (q.type !== 'open_ended' && q.options.length === 0))) {
      alert('Please fill out all questions and add options where necessary.');
      return;
    }
    if (questions.some((q) => !q.correctAnswer)) {
      alert('Please set a correct answer for all questions.');
      return;
    }
  
    const assessmentData = {
      assessmentName,
      description: assessmentDescription,
      allocatedTime,
      questions: questions.map(q => ({
        text: q.text,
        type: q.type,
        options: q.options.map(option => option.text),
        correctAnswer: q.correctAnswer,
      })),
    };
  
    try {
      const result = await createAssessment(assessmentData);
      console.log('Assessment created successfully:', result);
      const createdAssessmentID = result.AID;
      localStorage.setItem('assessmentID', createdAssessmentID.toString());
  
      const trainingData = {
        TrainingID: TrainingID,
        AID: createdAssessmentID.toString(),
      };
      await updateTrainingAID(trainingData.TrainingID, trainingData.AID);
      navigate(`/manage_completed_training/${TrainingID}`);
      alert('Assessment created successfully!');
    } catch (error) {
      alert('Failed to create assessment or update AID. Please try again.');
    }
  };  
  
  useEffect(() => { 
    const fetchLatestAssessment = async () => {
      try {
        const response = await getLastCreatedAssessmentId();
        if (response && response.status === "Success") {
        } else {
          alert("No assessments found");
        }
      } catch (error) {
        console.error("Failed to fetch latest assessment:", error);
        alert('Failed to fetch the latest assessment ID');
      }
    };
    fetchLatestAssessment();
  }, []);

  return (
    <div className="p-8 max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-md shadow-lg mt-10">
      <div className="flex justify-center p-5 mb-4 items-center">
        <h2 className="text-3xl font-semibold dark:text-gray-300">Create Assessment </h2>
      </div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Assessment Name"
          value={assessmentName}
          onChange={(e) => setAssessmentName(e.target.value)}
          className="w-full border py-2 px-4 rounded-md shadow-sm mb-2 dark:bg-slate-800 dark:text-gray-300"
        />
        <input
          type="text"
          placeholder="Assessment Description"
          value={assessmentDescription}
          onChange={(e) => setAssessmentDescription(e.target.value)}
          className="w-full border py-2 px-4 rounded-md shadow-sm dark:bg-slate-800 dark:text-gray-300"
        />
        <div className="flex items-center space-x-2 mt-3 px-2">
          <label className="text-blue-700 dark:text-blue-500 font-medium">
            Allocated Time :
          </label>
          <input
            type="number"
            placeholder="Minutes"
            value={allocatedTime}
            onChange={(e) => setAllocatedTime(Number(e.target.value) || 0)}
            className="w-24 border p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-gray-300 text-center"
            min="1"
          />
        </div>
      </div>

      {questions.map((question) => (
        <div key={question.id} className="w-full border p-4 rounded-md shadow-md dark:bg-slate-700 mb-4">
          <div className="mb-4 w-full flex justify-between items-center space-x-3">
            <input
              type="text"
              placeholder="Question"
              value={question.text}
              onChange={(e) => updateQuestionText(question.id, e.target.value)}
              className="w-full border p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-gray-300"
            />
            <Dropdown
              name="Question Type"
              value={question.type}
              options={questionTypes}
              onChange={(e) => updateQuestionType(question.id, e.target.value)}
              className="w-full mt-4"
            />
            <button
              className="text-red-500 hover:text-red-700"
              onClick={() => deleteQuestion(question.id)}
            >
              Delete
            </button>
          </div>

          {question.type === 'open_ended' ? (
            <input
              type="text"
              placeholder="Correct Answer"
              value={question.correctAnswer as string}
              onChange={(e) =>
                updateCorrectAnswer(question.id, e.target.value)
              }
              className="w-full border p-2 rounded-md shadow-sm dark:bg-slate-800 dark:text-gray-300"
            />
          ) : question.type === 'multiple_choice' ? (
            <div className="space-y-2">
              {question.options.map((option) => (
                <div key={option.id} className="flex items-center">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option.text}
                    checked={question.correctAnswer === option.text}
                    onChange={() => updateCorrectAnswer(question.id, option.text)}
                    className="mr-2"
                  />
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) =>
                      updateOptionText(question.id, option.id, e.target.value)
                    }
                    className="w-full border p-2 rounded-md dark:bg-slate-800 dark:text-gray-300"
                  />
                  <button
                    className="text-red-500 hover:text-red-700 ml-2"
                    onClick={() => deleteOption(question.id, option.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
              <button
                onClick={() => addOption(question.id)}
                className="bg-CustomYellow text-white p-2 rounded-md"
              >
                Add Option
              </button>
            </div>
          ) : question.type === 'checkbox' ? (
            <div className="space-y-2">
              {question.options.map((option) => (
                <div key={option.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={(question.correctAnswer as string[]).includes(option.text)}
                    onChange={() => {
                      const updatedCorrectAnswer = (question.correctAnswer as string[]).includes(option.text)
                        ? (question.correctAnswer as string[]).filter((ans) => ans !== option.text)
                        : [...(question.correctAnswer as string[]), option.text];
                      updateCorrectAnswer(question.id, updatedCorrectAnswer);
                    }}
                    className="mr-2"
                  />
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) =>
                      updateOptionText(question.id, option.id, e.target.value)
                    }
                    className="w-full border p-2 rounded-md dark:bg-slate-800 dark:text-gray-300"
                  />
                  <button
                    className="text-red-500 hover:text-red-700 ml-2"
                    onClick={() => deleteOption(question.id, option.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
              <button
                onClick={() => addOption(question.id)}
                className="bg-blue-500 text-white p-2 rounded-md"
              >
                Add Option
              </button>
            </div>
          ) : null}
        </div>
      ))}

      <div className="mb-4">
        <button
          onClick={addQuestion}
          className="bg-CustomYellow text-white p-2 rounded-md"
          >
          Add Question
        </button>

        <div className="mb-4 flex justify-center">
          <Button onClick={handleSave} className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600">
              Create
            </Button>
        </div>
      </div>
    </div>
  );
};
export default ChangeNewAssessment;