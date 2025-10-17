//BulkAdd, ViewCandidate, ViewFeedbackI, ViewAttendanceI, EditCandidate, Trainings, viewTraining, viewFeedback, Reports, Admin, EditUser, Profile,CreateTraining
//CreateAssessment, Questions, EditTrainings, Progress, ManageProgress, ManageCompletedTraining, ViewAssessment, ChangeNewAssessment, LoadAssessmentQuestions
//SendAssessment, AssessmentQuestion, Milestones, AddMilestones
import React from 'react';

interface ButtonProps {
  onClick?: () => void; // Make the onClick prop optional
  className?: string;
  children: React.ReactNode;
    disabled?: boolean;  // Add this line

}

const Button: React.FC<ButtonProps> = ({ onClick, className, children }) => {
  return (
    <div className="flex flex-col md:flex-row justify-end mt-6 space-y-4 md:space-y-0 md:space-x-4">
      <button
        onClick={onClick}
        type='button'
        className={`text-white bg-CustomYellow px-4 py-2 focus:outline-none rounded-lg text-sm font-semibold text-center transition-transform duration-300 ease-in-out transform hover:scale-105 ${className}`}
      >
        {children}
      </button>
    </div>
  );
};

export default Button;