// Candidates page, AddCandidate, ViewCandidate, EditCandidate, Trainings, viewTraining, Feedback, viewFeedback, Reports, viewUser, EditUser, 
// MonthlyTrainingStatusBarChart, CandidateParticipationLineChart, CreateTraining, LoadAssessment, EditTrainings, DisplayTraining, Progress, ManageProgress,
// ManageCompletedTraining, ChangeLoadAssessment, StatusVsCandidateCountBarChart, Milestones, Breakdown, AddMilestones, MilestoneAchieve

//BreakdownChart, MonthlyEnrollmentBarChart, RecentFeedbackLineChart, TrainerRatingsPieChart, TrainingsOverViewPieChart, MyTrainingsTable
import { RotatingLines} from "react-loader-spinner";

const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-800">
      <div className="p-5 rounded-lg bg-transparent bg-opacity-30 backdrop-blur-sm">
        <RotatingLines
          visible={true}
          width="100"
          strokeColor="#FF8C00"
          strokeWidth="3"
          animationDuration="0.75"
          ariaLabel="rotating-lines-loading"
        />
        <p className="text-center justify-center text-black  dark:text-white text-sm  font-semibold mt-3 animate-pulse">
          Loading... Please wait!
        </p>
      </div>
    </div>
  );
  
};

export default LoadingSpinner;
