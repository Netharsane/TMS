import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Login from "./Pages/Login";
import Candidates from "./Pages/Candidates";
import Admin from "./Pages/Admin";
import Trainings from "./Pages/Trainings";
import Progress from "./Pages/Progress";
import Feedback from "./Pages/Feedback";
import Reports from "./Pages/Reports";
import Profile from "./Pages/Profile";
import DefaultLayout from "./Layouts/DefaultLayout";
import Home from "./Pages/Home";
import ForgotPassword from "./Pages/ForgotPassword";
import ResetPassword from "./Pages/ResetPassword";
import NotFound from "./Pages/NotFound";
import CreateTraining from "./Pages/CreateTraining";
import Assessment from "./Pages/Assessment";
import CreateAssessment from "./Pages/CreateAssessment";
import AttendanceConf from "./Pages/AttendanceConf";
import AddCandidate from "./Pages/AddCandidate";
import BulkAdd from "./Pages/BulkAdd";
import FeedbackForm from "./Pages/FeedbackForm";
import CreateUser from "./Pages/CreateUser";
import Milestones from "./Pages/Milestones";
import ViewTraining from "./Pages/ViewTraining";
import Attendance from "./Pages/Attendance";
import ViewCandidate from "./Pages/ViewCandidate";
import ViewAttendanceI from "./Pages/ViewAttendanceI";
import ViewFeedbackI from "./Pages/ViewFeedbackI";
import EditCandidate from "./Pages/EditCandidate";
import EditTrainings from "./Pages/EditTrainings";
import ManageProgress from "./Pages/ManageProgress";
import ViewFeedback from "./Pages/ViewFeedback";
import ViewAssessment from "./Pages/ViewAssessment";
import ViewUser from "./Pages/ViewUser";
import EditUser from "./Pages/EditUser";
import AdminDashboard from "./Pages/AdminDashboard";
import TrainerDashboard from "./Pages/TrainerDashboard";
import ZonalManagerDashboard from "./Pages/ZonalManagerDashboard";
import SelectLanguage from "./Pages/SelectLanguage";
import LoadAssessment from "./Pages/LoadAssessment";
import Questions from "./Pages/Questions";
import ManageCompletedTraining from "./Pages/ManageCompletedTraining";
import Breakdown from "./Pages/Breakdown";
import AVO from "./Pages/AVO";
import MyTrainingsTable from "./Components/Tables/MyTrainingTable";
import DisplayTraining from "./Pages/DisplayTraining";
import AssessmentLanguage from "./Pages/AssessmentLanguage";
import AssessmentQuestion from "./Pages/AssessmentQuestion";
import SendAssessment from "./Pages/SendAssessment";
import AddMilestones from "./Pages/AddMilestones";
import MilestoneAchieve from "./Pages/MilestoneAchieve";
import AVOCandidate from "./Pages/AVOCandidate";
import ChangeAssessment from "./Pages/ChangeAssessment";
import ChangeNewAssessment from "./Pages/ChangeNewAssessment";
import ChangeLoadAssessment from "./Pages/ChangeLoadAssessment";
import LoadAssessmentQuestions from "./Pages/LoadAssessmentQuestions";
import ViewAssessmentByAID from "./Pages/ViewAssessmentByAID";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={<Home />} 
        />
        <Route
          path="/candidates"
          element={<DefaultLayout children={<Candidates />} />}
        />
        <Route
          path="/trainings"
          element={<DefaultLayout children={<Trainings />} />}
        />
        <Route
          path="/progress"
          element={<DefaultLayout children={<Progress />} />}
        />
        <Route
          path="/feedback"
          element={<DefaultLayout children={<Feedback />} />}
        />
        <Route
          path="/reports"
          element={<DefaultLayout children={<Reports />} />}
        />
        <Route
          path="/profile"
          element={<DefaultLayout children={<Profile />} />}
        />
        <Route
          path="/admin"
          element={<DefaultLayout children={<Admin />} />}
        />
        <Route
          path="/milestones"
          element={<DefaultLayout children={<Milestones />} />}
        />
        <Route
          path="/create_training"
          element={<DefaultLayout children={<CreateTraining trainerId="" />} />}
        />
        <Route
          path="/assessment"
          element={<DefaultLayout children={<Assessment />} />}
        />
        <Route
          path="/create_assessment"
          element={<DefaultLayout children={<CreateAssessment />} />}
        />
        <Route
          path="/add_candidate"
          element={<DefaultLayout children={<AddCandidate />} />}
        />
        <Route
          path="/bulk_add"
          element={<DefaultLayout children={<BulkAdd />} />}
        />
        <Route
          path="/view_training/:TrainingID" 
          element={<DefaultLayout><ViewTraining /></DefaultLayout>} 
        />
        <Route
          path="/view_training/:TrainingID/attendance/:TrainingID" 
          element={<DefaultLayout children={<Attendance />} />}
        />
        <Route 
          path="/" 
          element={<Milestones />} 
        />
        <Route 
          path="/breakdown" 
          element={<Breakdown />} 
        />
        <Route
          path="/attendance"
          element={<DefaultLayout children={<Attendance />} />}
        />
        <Route
          path="/view_candidate/:CandidateID"
          element={<DefaultLayout children={<ViewCandidate />} />}
        />
        <Route
          path="/view_candidate/:CandidateID/view_attendancei/:CandidateID"
          element={<DefaultLayout children={<ViewAttendanceI />} />}
        />
        <Route
          path="/view_feedbacki/:CandidateID"
          element={<DefaultLayout children={<ViewFeedbackI />} />}
        />
        <Route
          path="/view_feedbacki"
          element={<DefaultLayout children={<ViewFeedbackI />} />}
        />
        <Route
          path="/view_feedbacki/:trainingId"
          element={<DefaultLayout children={<ViewFeedbackI />} />}
        />
        <Route
          path="/edit_candidate/:CandidateID"
          element={<DefaultLayout children={<EditCandidate />} />}
        />
        <Route
          path="/edit_training/:TrainingID"
          element={<DefaultLayout children={<EditTrainings />} />}
        />
        <Route
          path="/load_assessment"
          element={<DefaultLayout children={<LoadAssessment />} />}
        />
        <Route
          path="/select_language/:id"
          element={<SelectLanguage />}
        /> 
        <Route
          path="/questions/:id"
          element={<DefaultLayout children={<Questions />} />}
        />
        <Route
          path="/assessment_language/:id"
          element={<AssessmentLanguage />}
        /> 
        <Route 
          path="/assessment_language/:assessmentId/:candidateId/:trainingId" 
          element={<AssessmentLanguage />} 
        />
        <Route
          path="/assessment_question/:id/:language"
          element={<AssessmentQuestion />}
        /> 
        <Route 
          path="/manage_progress/:TrainingID"
          element={<DefaultLayout children={<ManageProgress />}/>}
        />
        <Route 
          path="/manage_completed_training/:TrainingID"
          element={<DefaultLayout children={<ManageCompletedTraining />}/>}
        />
        <Route 
          path="/send_assessment" 
          element={<DefaultLayout children={<SendAssessment />} />}
        />
        <Route 
          path="/view_feedback/:trainingId"
          element={<DefaultLayout children={<ViewFeedback />}/>}
        />
        <Route 
          path="/view_assessment"
          element={<DefaultLayout children={<ViewAssessment/>}/>}
        />
        <Route 
          path="/view_user"
          element={<DefaultLayout children={<ViewUser/>}/>}
        />
        <Route
          path="/create_user"
          element={<DefaultLayout children={<CreateUser />} />}
        />
        <Route 
          path="/add_milestone"
          element={<DefaultLayout children={<AddMilestones/>}/>}
        />
        <Route 
          path="/add_achieve"
          element={<DefaultLayout children={<MilestoneAchieve/>}/>}
        />
        <Route 
          path="/edit_user/:UserID"
          element={<DefaultLayout children={<EditUser/>}/>}
        />
        <Route
          path="/change_assessment"
          element={<DefaultLayout children={<ChangeAssessment />} />}
        />
        <Route
          path="/change_new_assessment"
          element={<DefaultLayout children={<ChangeNewAssessment />} />}
        />
        <Route
          path="/change_load_assessment"
          element={<DefaultLayout children={<ChangeLoadAssessment />} />}
        />
        <Route
          path="/load_assessment_questions/:id"
          element={<LoadAssessmentQuestions />}
        />      
        <Route 
          path="/view_assessment_by_aid"
          element={<DefaultLayout children={<ViewAssessmentByAID/>}/>}
        />
        <Route 
          path="/admin-dashboard" 
          element={<AdminDashboard />} 
        />
        <Route 
          path="/trainer-dashboard" 
          element={<TrainerDashboard />} 
        />
        <Route 
          path="/zonal-manager-dashboard" 
          element={<ZonalManagerDashboard />} 
        />
        <Route 
          path="/admin_dashboard"
          element={<DefaultLayout children={<AdminDashboard/>}/>}
        />
        <Route 
          path="/trainer_dashboard"
          element={<DefaultLayout children={<TrainerDashboard/>}/>}
        />
        <Route 
          path="/zonalm_dashboard"
          element={<DefaultLayout children={<ZonalManagerDashboard/>}/>}
        />
        <Route 
          path="/" 
          element={<AdminDashboard />} 
        />
        <Route 
          path="/avo" 
          element={<DefaultLayout children={<AVO />} />} 
        />         
        <Route 
          path="/avo-candidate/:candidateId" 
          element={<AVOCandidate />} 
        />
        <Route 
          path="/"
          element={<MyTrainingsTable />} 
        />
        <Route 
          path="/login" 
          element={<Login />} 
        />
        <Route 
          path="/forgot_password" 
          element={<ForgotPassword />} 
        />
        <Route 
          path="/reset_password" 
          element={<ResetPassword />} 
        />
        <Route 
          path="/*" 
          element={<NotFound />} 
        />
        <Route 
          path="/feedback_form" 
          element={<FeedbackForm />} 
        />
        <Route 
          path="/confirm-attendance" 
          element={<AttendanceConf />} 
        />
        <Route 
          path="/display-training/:TrainingID" 
          element={<DisplayTraining />} 
        />
      </Routes>
    </Router>
  );
};

export default App;
