// api.tsx
import axios from 'axios';

// const BASE_URL = 'http://localhost:7101/TrainingSystem/jersey'; 
// const BASE_URL = 'http://localhost:8081/tms/jersey'; 
// const BASE_URL = 'https:secure.janashakthi.com/tms/jersey'; 
const BASE_URL = 'https://uatapi.janashakthi.com/tms';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer e86530a2-804c-3779-8d77-ac625c872b41'
  },
});


/**------------------------ Login---------------------------- **/

//changePassword - Profile
export const changePassword = async (passwordData: { currentPassword: string; newPassword: string; confirmPassword: string; }) => {
  try {
    const response = await api.post('/authservice/v1.0/changePassword', passwordData, {
      withCredentials: true, 
    });
    return response.data;
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
};

//loginUser - Login jsahd
export const loginUser = async (username: string, password: string) => {
  try {
    const response = await api.post("/authservice/v1.0/login", {
      username,
      password,
    }, { withCredentials: false });

    if (response.data) {
      return response.data; 
    } else {
      throw new Error("Login response did not contain valid data.");
    }
  } catch (error) {
    console.error("Error logging in:", error);
    throw new Error("Failed to login. Please try again later.");
  }
};

//sendForgotPasswordLink - ForgotPassword
export const sendForgotPasswordLink = async (payload: { email: string; username: string }) => {
  try {
    const response = await api.post("/authservice/v1.0/forgot", payload, {
      withCredentials: true,
    });

    if (response.data) {
      return response.data;
    } else {
      throw new Error("No response data from forgot password API.");
    }
  } catch (error) {
    console.error("Error sending forgot password link:", error);
    throw new Error("Failed to send reset link. Please try again later.");
  }
};


//resetPassword - ResetPassword
export const resetPassword = async (token: string, newPassword: string) => {
  try {
    const response = await api.post(`/authservice/v1.0/reset_password?token=${token}`,
      { password: newPassword }
    );

    if (response.data && response.data.status === "Success") {
      return response.data;
    } else {
      throw new Error(response.data?.message || "Failed to reset password.");
    }
  } catch (error) {
    console.error("Error resetting password:", error);
    throw new Error("Error resetting password.");
  }
};



/**------------------------ Channel, Zone, Region, Branch ---------------------------- **/

// Fetch dropdown data for Zones, Regions, Branches, and Channels
export const getDropdownData = async () => {
  try {
    const response = await api.post('/candidate/v1.0/getDropdownData'); 
    return response.data; 
  } catch (error) {
    console.error('Error fetching dropdown data:', error);
    throw error; 
  }
};



/**------------------------ Dashboard---------------------------- **/

/**------------------------ Calendar---------------------------- **/
export const getTrainingsByStartDate = async (startDate: string) => {
  try {
    const response = await api.post(
      '/trainings/v1.0/viewTrainingByStartDate',
      { StartDate: startDate },
      { withCredentials: true } // Ensures cookies/session are sent
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching trainings:', error);
    throw new Error('Failed to fetch trainings. Please try again later.');
  }
};

export const getStartDates = async () => {
  try {
    const response = await api.post('/trainings/v1.0/viewStartDate', {}, {
      withCredentials: true,
    });

    if (response.data.Status === "Success") {
      return response.data.trainingDetails;
    } else {
      throw new Error(response.data.Status);
    }
  } catch (error) {
    console.error('Error fetching start dates:', error);
    throw new Error('Failed to fetch start dates. Please try again later.');
  }
};


/**------------------------ Admin Dashboard---------------------------- **/

//CandidateCount - AdminDashboard, ZonalManagerDashboard

export const getCandidateCount = async (): Promise<number> => {
  try {
    const response = await api.post('/candidate/v1.0/candidateCount', {}, { withCredentials: true });
    return response.data.CandidateCount;
  } catch (error) {
    console.error('Error fetching candidate count:', error);
    throw error;
  }
};

//TrainerCount
export const getTrainerCount = async (): Promise<number> => {
  try {
    const response = await api.post('/trainer/v1.0/trainerCount', {}); 
    return response.data.TrainerCount;
  } catch (error) {
    console.error('Error fetching trainer count:', error);
    throw error;
  }
};

//TrainingCount - AdminDashboard, ZonalManagerDashboard
export const getTrainingCount = async (): Promise<number> => {
  try {
    const response = await api.post('/trainings/v1.0/trainingCount', {}, { withCredentials: true }); 
    return response.data.TrainingCount;
  } catch (error) {
    console.error('Error fetching training count:', error);
    throw error;
  }
};

// GetTrainingCountByStatus- TrainingsOverViewPieChart
export const getTrainingCountByStatus = async (): Promise<{ Status: string; Count: number }[]> => {
  try {
    const response = await api.post('/trainings/v1.0/statusCount', {}, { withCredentials: true }); 
    return response.data.StatusCounts;
  } catch (error) {
    console.error('Error fetching training status count:', error);
    throw error;
  }
};

//GetTrainerRatings- RecentFeedbackLineChart
export const getTrainerRatings = async (): Promise<{
  average_rating: any;
  trainername: string;
}[]> => {
  try {
    const response = await api.post('/trainer/v1.0/trainerRatings', {}); 
    return response.data;
  } catch (error) {
    console.error('Error fetching trainer ratings:', error);
    throw error;
  }
};

//GetMonthlyEnrollmentCandidateCount- MonthlyEnrollmentBarChart
export const getMonthlyEnrollmentData = async (): Promise<{ Month: string; CandidateCount: number }[]> => {
  try {
    const response = await api.post('/candidate/v1.0/countCandidatesByMonth', {}, { withCredentials: true });
    return response.data.monthWiseCounts;
  } catch (error) {
    console.error('Error fetching monthly enrollment data:', error);
    throw error;
  }
};


/**------------------------ Trainer Dashboard---------------------------- **/

//getTrainerFeedbackCount - TrainerRatingsPieChart
export const getTrainerFeedbackCount = async () => {
  try {
    const response = await api.post('/feedback/v1.0/getTrainerFeedbackCount', {}, { withCredentials: true }); 
    if (response.data.Status === "Success") {
      return response.data.ratingsData; 
    } else {
      throw new Error(response.data.Status);
    }
  } catch (error) {
    console.error('Error fetching trainer ratings:', error);
    throw new Error('Failed to fetch trainer ratings. Please try again later.');
  }
};

//completedTrainingCount - MonthlyTrainingStatusBarChart 
export const completedTraining = async () => {
  try {
      const response = await api.post('/trainings/v1.0/completedTraining', null, { withCredentials: true }); 
      if (response.data.Status === "Success") {
          return response.data.output; 
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
    console.error('Error fetching trainings:', error);
    throw error; 
  }
};

//cancelledTrainingCount - MonthlyTrainingStatusBarChart
export const cancelledTraining = async () => {
  try {
      const response = await api.post('/trainings/v1.0/cancelledTraining', null, { withCredentials: true }); 
      if (response.data.Status === "Success") {
          return response.data.output; 
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
    console.error('Error fetching trainings:', error);
    throw error; 
  }
};

//scheduledTrainingCount - MonthlyTrainingStatusBarChart
export const scheduledTraining = async () => {
  try {
      const response = await api.post('/trainings/v1.0/scheduledTraining', null, { withCredentials: true }); 
      if (response.data.Status === "Success") {
          return response.data.output; 
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
    console.error('Error fetching trainings:', error);
    throw error; 
  }
};

//inProgressTrainingCount - MonthlyTrainingStatusBarChart 
export const inProgressTraining = async () => {
  try {
      const response = await api.post('/trainings/v1.0/inProgressTraining', null, { withCredentials: true }); 
      if (response.data.Status === "Success") {
          return response.data.output; 
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
    console.error('Error fetching trainings:', error);
    throw error; 
  }
};

//getDailyAttendanceCount - CandidateParticipationLineChart
export const getDailyAttendanceCount = async (_selectedMonth: string) => {
  try {
    const response = await api.post('/trainings/v1.0/dailyAttendanceCount', {}, { withCredentials: true });
    if (response.data.Status === 'Success') {
      return response.data.output; 
    } else {
      console.error('Error fetching daily attendance count:', response.data.Status);
      return null;
    }
  } catch (error) {
    console.error('Error making API request:', error);
    return null;
  }
};

//getTrainerTrainings - MyTrainingsTable
export const getTrainerTrainings = async () => {
  try {
      const response = await api.post('/trainings/v1.0/viewTraining', null, { withCredentials: true });

      if (response.data.Status === "Success") {
          return response.data.output;
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
      console.error('Error fetching trainings:', error);
      throw error; 
  }
};


/**------------------------ Zonal Manager Dashboard---------------------------- **/

//getMissedTrainingCandidates - TrainingMissedCandidatesTable
export const getMissedTrainingCandidates = async () => {
  try {
    const response = await api.post('/attendance/v1.0/viewMissedTrainingCandidates', null, {
      withCredentials: true, 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching missed training candidates:', error);
    throw new Error('Failed to fetch missed training candidates. Please try again later.');
  }
};

//getStatusCount - StatusVsCandidateCountBarChart
export const getStatusCount = async () => {
  try {
    const response = await api.post('/candidate/v1.0/statusCount', {}, { withCredentials: true });
    if (response.data.Status === 'Success') {
      return response.data.output; 
    } else {
      console.error('Error fetching status count:', response.data.Status);
      return null;
    }
  } catch (error) {
    console.error('Error making API request:', error);
    return null;
  }
};



/**------------------------ Candidates---------------------------- **/

// Get all candidates -Candidates, Reports, CreateTraining, EditTrainings, Milestones, AddMilestones
export const getCandidates = async () => {
  try {
    const response = await api.post('/candidate/v1.0/viewCandidate', {}, {
      withCredentials: true, 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching candidates:', error);
    throw new Error('Failed to fetch candidates. Please try again later.');
  }
};

//delete candidate- Candidates Page
export const deleteCandidate = async (candidateID: string) => {
  try {
    const response = await api.post('/candidate/v1.0/deleteCandidate', {
      CandidateID: candidateID
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting candidate:', error);
    throw error;
  }
};

//getCandidatesWhoAligibleToGetAVOCode - AVO
export const getCandidatesForAVO = async () => {
  try {
    const response = await api.post('/candidate/v1.0/avoCandidate', {}, {
      withCredentials: true, 
    });
    if (response.data.Status === 'Success') {
      return response.data.output; 
    } else {
      console.error('Failed to fetch candidates. Please try again later.', response.data.Status);
      return null;
    }
  } catch (error) {
    console.error('Error making API request:', error);
    return null;
  }
};

// GetCandidateDetailsByCandidateID- AVOCandidate, ViewCandidate, EditCandidate
export const getCandidateById = async (candidateId: string) => {
  try {
    const response = await api.post(`/candidate/v1.0/viewCandidatebyID`, {
      CandidateID: candidateId
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching candidate details:', error);
    throw new Error('Failed to fetch candidate details. Please try again later.');
  }
};

// UpdateAVOCodeForCandidate - AVO Candidate
export const updateCandidateCode = async (CandidateID: string, candidateData: any) => {
  try {
    const response = await api.post(`/candidate/v1.0/updateCandidateCode`, {
      CandidateID,
      ...candidateData,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating candidate code:', error);
    throw new Error('Failed to update candidate code. Please try again later.');
  }
};

//create candidate one by one - AddCandidate
export const createCandidate = async (candidateData: any) => {
  try {
    const response = await api.post('/candidate/v1.0/createCandidate', candidateData,{ withCredentials: true });
    return response.data;
  } catch (error) {
    console.error('Error creating candidate:', error);
    throw error;
  }
};

//getNextCandidateID- AddCandidate, CreateTraining
export const getNextCandidateID = async () => {
  const response = await axios.get('/candidate/v1.0/nextCandidateID');
  return response.data;
};

//getAlreadyUsedCandidateIDAndCode- AddCandidate, BulkAdd
export const getAvailableNICAndCode = async () => {
  try {
    const response = await api.post('/candidate/v1.0/getAvailableNICAndCode'); 
    return response.data;
  } catch (error) {
    console.error('Error fetching available NIC and Code:', error);
    throw error; 
  }
};

//AddCandidatesASBulk- BulkAdd
export const createCandidateBulk = async (jsonData: any) => {
  try {
    const response = await api.post('/candidate/v1.0/createCandidatesBulk',
      jsonData,
      { withCredentials: true } 
    );
    console.log('Backend response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending data to backend:', error);
    throw new Error('Error sending data to backend');
  }
};

// Update candidate - EditCandidate
export const updateCandidate = async (CandidateID: string, candidateData: any) => {
  try {
    const response = await api.post(`/candidate/v1.0/updateCandidate`, {
      CandidateID,
      ...candidateData
    });
    return response.data;
  } catch (error) {
    console.error('Error updating candidate:', error);
    throw new Error('Failed to update candidate details. Please try again later.');
  }
};



/**------------------------ Trainings---------------------------- **/

//GetTrainings- Trainings, Reports
export const getTrainings = async () => {
  try {
      const response = await api.post('/trainings/v1.0/viewAllTrainings', null, { withCredentials: true }); 

      if (response.data.Status === "Success") {
          return response.data.output; 
      } else {
          throw new Error(response.data.Status);
      }
  } catch (error) {
      console.error('Error fetching trainings:', error);
      throw error; 
  }
};

// Delete training- Trainings
export const deleteTraining = async (trainingID: string) => {
  try {
    const response = await api.post('/trainings/v1.0/deleteTrainings', {
      TrainingID: trainingID,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting training:', error);
    throw error;
  }
};

// Get training details by ID with attached candidates and attendance confirmation - viewTraining
export const TrainingWithAttendanceConfirmation = async (TrainingID: string) => {
  try {
    const response = await api.post('/trainings/v1.0/DisplayTrainingWithAttendanceConfirmation', {
      TrainingID: TrainingID
    });
    return response.data; 
  } catch (error) {
    console.error('Error fetching training details:', error);
    throw new Error('Failed to fetch training details. Please try again later.');
  }
};

//createTrainingWithCandidates - CreateTraining
export const createTrainingWithCandidates = async (trainingData: any, candidateIds: string[]) => {
  try {
    const requestData = {
      ...trainingData,
      CandidateID: candidateIds,
    };
    console.log('Request Data:', requestData); 
    const response = await api.post('/trainings/v1.0/createTrainingWithCandidates', requestData, { withCredentials: true });
    return response.data;
  } catch (error) {
    console.error('Error creating training and attaching candidates:', error);
    throw error; 
  }
};

// Get training details by ID with attached candidates - EditTrainings
export const getTrainingById = async (TrainingID: string) => {
  try {
    const response = await api.post('/trainings/v1.0/viewTrainingById', {
      TrainingID: TrainingID,
    });
    return response.data; 
  } catch (error) {
    console.error('Error fetching training details:', error);
    throw new Error('Failed to fetch training details. Please try again later.');
  }
};

//updateTrainingDetails - EditTrainings
export const updateTraining = async (TrainingID: string, trainingData: any) => {
  try {
    const response = await api.post(`/trainings/v1.0/updateTraining`, {
      TrainingID,
      ...trainingData
    });
    return response.data;
  } catch (error) {
    console.error('Error updating training:', error);
    throw new Error('Failed to update training. Please try again later.');
  }
};

// Get candidates by training ID - EditTrainings
export const getCandidatesByTrainingId = async (TrainingID: string) => {
  try {
    const response = await api.post(`/trainings/v1.0/viewCandidatesByTrainingID`, { TrainingID });

    if (response.data && response.data.Status && response.data.Status.startsWith('Fail')) {
      console.error('Backend error:', response.data.Status);
      return [];
    }

    if (Array.isArray(response.data.candidates)) {
      return response.data.candidates;
    } else {
      console.error('Unexpected data format:', response.data);
      return [];
    }
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return [];
  }
};

//updateTrainerRemark - EditTrainings
export const updateTrainerRemark = async (TrainingID: string, TrainerRemark: string) => {
  try {
    const response = await api.post(`/progress/v1.0/updateTrainerRemark`, {
      TrainingID,
      TrainerRemark
    }); 
    return response.data;
  } catch (error) {
    console.error('Error updating trainer remark:', error);
    throw error;
  }
};

//displayTrainingById - DisplayTraining
export const displayTrainingById = async (TrainingID: string) => {
  try {
    const response = await api.post('/trainings/v1.0/DisplayTrainingById', { TrainingID });
    return response.data; 
  } catch (error) {
    console.error('Error fetching training details:', error);
    throw new Error('Failed to fetch training details. Please try again later.');
  }
};



/**------------------------ Profile---------------------------- **/

//getProfile - Profile
export const getProfile = async () => {
  try {
    const response = await api.post('profile/getProfile', {}, {
      withCredentials: true, 
    });

    if (response.status !== 200) {
      throw new Error('Failed to fetch profile data');
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching profile:", error);
    throw error;
  }
};

//updateProfile - Profile
export const updateProfile = async (profileData: any) => {
  try {
    const response = await api.post('/profile/v1.0/updateProfile', profileData, {
      withCredentials: true, 
    });
    console.log('Profile updated successfully:', response.data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Error updating profile:', error.message);
      if (error.response) {
        console.error('Error details:', error.response.data);
      }
    } else {
      console.error('Unexpected error:', error);
    }
    throw error;
  }
};



/**------------------------ Progress---------------------------- **/

// Get all progress - Progress
export const getProgress = async () => {
  try {
    const response = await api.post('/progress/v1.0/viewProgress', null, { withCredentials: true });
    if (response.data.Status === "Success") {
      return response.data.Trainings; 
    } else {
      throw new Error(response.data.Status);
    }
  } catch (error) {
    console.error('Error fetching progress:', error);
    throw error;
  }
};

// Get completed training progress - Progress
export const getCompletedTrainingProgress = async () => {
  try {
    const response = await api.post('/progress/v1.0/viewCompletedTrainingProgress', null, { withCredentials: true });
    if (response.data.Status === "Success") {
      return response.data.Trainings; 
    } else {
      throw new Error(response.data.Status);
    }
  } catch (error) {
    console.error('Error fetching progress:', error);
    throw error;
  }
};

// Get training details by ID with attached candidates - ManageProgress, ManageCompletedTraining
export const getProgressById = async (TrainingID: string) => {
  try {
    const response = await api.post('/progress/v1.0/viewProgressById', {
      TrainingID: TrainingID
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching training details:', error);
    throw new Error('Failed to fetch training details. Please try again later.');
  }
};


//sendSurveyEmail - ManageCompletedTraining
export const sendSurveyEmail = async (trainingId: string, candidateId: string) => {
  try {
    const response = await api.post('/feedback/v1.0/sendSurvey', { TrainingID: trainingId, CandidateID: candidateId });
    if (response.status === 200) {
      return response.data.Message || "Survey email sent successfully.";
    } else {
      console.error('Failed to send survey email.');
      return null;
    }
  } catch (error) {
    console.error('Error sending survey email:', error);
    return null;
  }
};

//updateTrainingAID - ChangeNewAssessment, LoadAssessmentQuestions
export const updateTrainingAID = async (trainingId: string, aid: string) => {
  try {
    const response = await api.post(`/assessments/v1.0/updateAID`, {
      TrainingID: trainingId,
      AID: aid,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating AID for the training:', error);
    throw new Error('Failed to update AID. Please try again later.');
  }
};

// Function to send email to candidates - SendAssessment
export const sendEmailToCandidate = async (
  trainingId: string,
  assessmentId: string,
  selectedCandidates: string[]
): Promise<any> => {
  try {
    const response = await api.post(`/assessments/v1.0/sendEmailToCandidate`, {
      TrainingID: trainingId,
      AssessmentID: assessmentId,
      SelectedCandidates: selectedCandidates,
    });
    return response.data;
  } catch (error) {
    console.error("Error sending email to candidate:", error);
    throw error;
  }
};


/**------------------------ Admin---------------------------- **/

//getUserCountByUserRole- Admin
export const getUserCountByUserRole = async (): Promise<{ UserRole: string; UserCount: number; }[]> => {
  try {
    const response = await api.post('/user/v1.0/userCountByUserRole', {}, {
      withCredentials: true
    });
    return response.data.RoleCounts;
  } catch (error) {
    console.error('Error fetching user role counts:', error);
    throw error;
  }
};

//Add users - CreateUser
export const createUser = async (userData: any) => {
  try {
    const response = await api.post('/user/v1.0/createUser', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// getNextUserID - CreateUser
export const getNextUserID = async () => {
  const response = await axios.get('/user/v1.0/nextUserID');
  return response.data;
};

//getUserDetailsByRole - viewUser
export const getUserDetailsByRole = async (inputData: { UserRole: string }) => {
  try {
    const response = await api.post('/user/v1.0/getUserDetailsByRole', inputData); 
    return response.data;
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw error;
  }
};

// DeleteUser - viewUser
export const deleteUser = async (inputData: { UserID: string }) => {
  try {
    const response = await api.post('/user/v1.0/deleteUser', inputData);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

//view candidates by id - EditUser
export const viewUserbyID = async (userId: string) => {
  try {
    const response = await api.post('/user/v1.0/viewUserbyID', {
      UserID: userId
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw new Error('Failed to fetch user details. Please try again later.');
  }
};

// Update Users - EditUser
export const updateUser = async (UserID: string, userData: any) => {
  try {
    const response = await api.post(`/user/v1.0/updateUsers`, {
      UserID,
      ...userData,
    });
    console.log('Update response:', response.data);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error updating user:', (error as any).response?.data || error.message);
      throw new Error('Failed to update user details. Please try again later.');
    } else {
      console.error('Unknown error occurred:', error);
      throw new Error('An unexpected error occurred.');
    }
  }
};


/**------------------------ Milestones---------------------------- **/

//getProjectNames- Admin, Milestones, AddMilestones
export const getProjectNames = async () => {
  try {
    const response = await api.post('/milestone/v1.0/getProjectNames', {});
    return response.data;
  } catch (error) {
    console.error('Error fetching project names:', error);
    throw error;
  }
};

//getCorrespondingMilestonesForProjectName - Admin
export const getMilestonesByProject = async (projectName: any) => {
  try {
    const response = await api.post('/milestone/v1.0/milestonesByProject', { projectName });
    return response.data; 
  } catch (error) {
    console.error('Error fetching milestones for project:', error);
    throw error;
  }
};

//updateMilestones- Admin
export const updateMilestoneInDatabase = async (milestoneData: any) => {
  try {
    const response = await api.post('/milestone/v1.0/updateMilestone', milestoneData, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating milestone:', error);
    throw error;
  }
};

// CreateMilestones - Admin
export const createMilestone = async (milestoneData: any) => {
  try {
    const response = await api.post('/milestone/v1.0/createMilestone', milestoneData);
    return response.data;
  } catch (error) {
    console.error('Error creating milestone:', error);
    throw error;
  }
};

// DeleteMilestone - Admin
export const deleteMilestoneFromDatabase = async (milestoneData: { milestoneId: string }) => {
  try {
      const response = await api.post('/milestone/v1.0/deleteMilestone', milestoneData);
      return response.data;
  } catch (error) {
      console.error('Error deleting milestone:', error);
      throw error;
  }
};

// CreateNewProject - Admin
export const createProject = async (projectData: any) => {
  try {
    const response = await api.post('/milestone/v1.0/createProject', projectData);
    return response.data;
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
};

//getMilestoneProgressData - Milestones, AddMilestones
export const getMilestoneProgressData = async () => {
  try {
    const response = await api.post('/candidate/v1.0/getMilestoneProgress', {});
    return response.data.ProgressData;
  } catch (error) {
    console.error('Error fetching milestone progress data:', error);
    return [];
  }
};

//GetMilestonesByProjectName - Breakdown, MilestoneAchieve
export const fetchMilestonesByProjectName = async (projectName: string, candidateID: string | null) => {
  try {
    const requestBody = {
      projectname: projectName,
      candidateid: candidateID ? parseInt(candidateID) : null,
    };

    const response = await api.post('/milestone/v1.0/getMilestonesByProjectAndCandidate', requestBody);
    if (response.data.Status === "Success") {
      return response.data.Milestones;
    } else {
      console.error("Failed to fetch milestones:", response.data.Status);
      return [];
    }
  } catch (error) {
    console.error("Error fetching milestone data:", error);
    throw error;
  }
};

//getMilestones - BreakdownChart
export const getMilestones = async (projectName: string, candidateId: number) => {
  try {
    const response = await api.post(
      '/milestone/v1.0/getMilestones',
      { projectname: projectName, candidateid: candidateId },
      { withCredentials: true }
    );

    if (response.data.Status.startsWith("Success")) {
      return response.data.Milestones;
    } else {
      throw new Error(response.data.Status);
    }
  } catch (error) {
    console.error('Error fetching milestones:', error);
    throw new Error('Failed to fetch milestones. Please try again later.');
  }
};

//updateAchieved - MilestoneAchieve
export const updateAchieved = async (milestoneData: any) => {
  try {
    const response = await api.post('/milestone/v1.0/updateAchieved', milestoneData, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating milestone:', error);
    throw error;
  }
};



/**------------------------ Feedback---------------------------- **/

// getFeedbackDetailsByCandidateId- viewfeedbacki(viewcandidate)
export const getFeedbackDetailsByCandidateId = async (candidateId: string) => {
  try {
    const response = await api.post(`/feedback/v1.0/getFeedbackDetailsByCandidateId`, {
      candidateid: candidateId,
    });

    if (response.data.status !== "Success") {
      throw new Error(response.data.status);
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching feedback details:", error);
    throw new Error("Failed to fetch feedback details. Please try again later.");
  }
};

//View Feedbacks - Feedback
export const getFeedbacks = async () => {
  try {
    const response = await api.post('/feedback/v1.0/getTrainingFeedbacks', {}, { withCredentials: true });

    if (response.data.status === "Success") {
      return response.data.feedbacks;
    } else {
      throw new Error(response.data.status);
    }
  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    throw new Error('Failed to fetch feedbacks. Please try again later.');
  }
};

//GetFeedbackDetails by FeedbackId - viewFeedback
export const getFeedbackDetails = async (trainingId: number) => {
  try {
    const response = await api.post(`/feedback/v1.0/getFeedbackDetailsByTrainingId`, {
      trainingId, // JSON body
    });

    if (response.data.status !== "Success") {
      throw new Error(response.data.status);
    }

    return response.data; // includes status and feedbacks
  } catch (error) {
    console.error('Error fetching feedback details:', error);
    throw new Error('Failed to fetch feedback details. Please try again later.');
  }
};

//submitFeedback - FeedbackForm
export const submitFeedback = async ( trainingId: number, candidateId: number,
  feedbackData: { Rating: number; TrainerFeedback: string; TrainingFeedback: string; TrainingUsefulnessFeedback: string; TrainingFacilitiesFeedback: string; AdditionalFeedback: string;  }
) => {
  try {
    const response = await api.post(
      `/feedback/v1.0/submitFeedback?TrainingID=${trainingId}&CandidateID=${candidateId}`,
      feedbackData,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error('Error submitting feedback:', error);
    throw error;
  }
};



/**------------------------ Assessments---------------------------- **/

//createAssessment - CreateAssessment, ChangeNewAssessment
export const createAssessment = async (assessmentData: any) => {
  try {
    const response = await api.post('/assessments/v1.0/createAssessment', assessmentData, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error creating assessment:', error);
    throw error;
  }
};

// Function to get the last created assessment ID - CreateAssessment, ChangeNewAssessment
export const getLastCreatedAssessmentId = async (): Promise<{ status: string, assessmentId: number } | null> => {
  try {
    const response = await api.post(`/assessments/v1.0/getLastCreatedAssessmentId`, {});
    if (response.data.status === 'Success') {
      return {
        status: response.data.status,
        assessmentId: response.data.assessmentId,
      };
    } else {
      console.error('Error fetching the last created assessment ID:', response.data.message);
      return null;
    }
  } catch (error) {
    console.error('Error fetching the last created assessment ID:', error);
    return null;
  }
};

//fetchAssessments - LoadAssessment, ChangeLoadAssessment
export const fetchAssessments = async (trainerId: string) => {
  try {
    const response = await api.post('/assessments/v1.0/viewAssessments', { trainerId }, {
      withCredentials: true, 
    });
    return response.data; 
  } catch (error) {
    console.error('Error fetching assessments:', error);
    throw error; 
  }
};

//viewAssessmentById - Questions, ViewAssessmentByAID, ViewAssessment, LoadAssessmentQuestions, SendAssessment
export const viewAssessmentById = async (assessmentId: string) => {
  try {
    const response = await api.post('/assessments/v1.0/viewAssessmentById', { assessmentId }, {
      withCredentials: true, 
    });
    return response.data; 
  } catch (error) {
    console.error('Error fetching assessment by ID:', error);
    throw error; 
  }
};

//viewAssessmentByAssessmentId - AssessmentQuestion
export const viewAssessmentByAssessmentId = async (assessmentId: string) => {
  try {
    const response = await api.post('/assessments/v1.0/viewAssessmentByAssessmentId', { assessmentId }, {
      withCredentials: true,
    });
    return response.data; 
  } catch (error) {
    console.error('Error fetching assessment by ID:', error);
    throw error; 
  }
};

//submitResults - AssessmentQuestion
export const submitResults = async (trainingId: number, candidateId: number, marks: number, assessmentId: number ) => {
  try {
    const inputData = {
      TrainingID: trainingId,
      CandidateID: candidateId,
      Marks: marks,
      AssessmentID: assessmentId,
    };
    const response = await api.post("/assessments/v1.0/submitResults", inputData);
    return response.data;
  } catch (error) {
    console.error("Error submitting results:", error);
    throw error;
  }
};

export const submitAssessmentResponses = async (answers: {
  CandidateID: number;
  TrainingID: number;
  AID: number;
  QID: number;
  GivenAnswer: string;
  CorrectAnswer: string;
}[]) => {
  try {
    const inputData = {
      Answers: answers,
    };
    const response = await api.post("/assessments/v1.0/submitAssessmentResponses", inputData);
    return response.data;
  } catch (error) {
    console.error("Error submitting assessment responses:", error);
    throw error;
  }
};

export const submitAssessmentResponsesAID = async (data: {
  CandidateID: number;
  TrainingID: number;
  AID: number;
  QID: number;
  GivenAnswer: string;
  CorrectAnswer: string;
}[]) => {
  try {
    const response = await api.post('/assessments/v1.0/submitAssessmentResponsesAID', data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting assessment responses:', error);
    throw error;
  }
};


/**------------------------ Attendance ---------------------------- **/

// Modify the fetch function to return the entire response - ViewAttendanceI
export const fetchAttendanceByCandidateId = async (CandidateID: any) => {
  try {
      const response = await api.post('/attendance/v1.0/viewAttendanceByCandidateId', {
          candidateId: CandidateID,
      });
      return response.data;
  } catch (error) {
      console.error("Error fetching attendance:", error);
      throw error;
  }
};

// fetchAttendanceByTrainingId - Attendance
export const fetchAttendanceByTrainingId = async (trainingId: string) => {
  try {
    const response = await api.post(`/attendance/v1.0/viewAttendanceByTrainingId`, {
      trainingId: trainingId,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching attendance data:', error);
    throw error;
  }
};


//submitAttendance - AttendanceConf
export const submitAttendance = async ( trainingId: string, candidateId: string, confirmationStatus: string, rejectionReason: string ) => {
  try {
    const response = await api.post('/attendance/v1.0/confirmAttendances', {trainingId, candidateId, confirmationStatus, rejectionReason,},
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error('Error confirming Attendance:', error);
    throw error;
  }
};

// Define the function to mark attendance - ManageProgress
export const markAttendance = async (attendanceData: { TrainingID: string; attendance: { CandidateID: string; IsPresent: boolean }[] }) => {
  try {
    const response = await api.post('/attendance/v1.0/markAttendance', attendanceData);
    return response.data; 
  } catch (error) {
    console.error("Error marking attendance:", error);
    throw error; 
  }
};



/**------------------------ Reports---------------------------- **/

// fetchAllMissedTrainingCandidates - Reports
export const fetchAllMissedTrainingCandidates = async () => {
  try {
    const response = await api.post(`/attendance/v1.0/viewAllMissedTrainingCandidates`, null, {
      withCredentials: true, 
    });
    return response.data; 
  } catch (error) {
    console.error("Error fetching all missed training candidates:", error);
    throw error; 
  }
};


// fetchCandidateTrainingDetails-  Reports
export const fetchCandidateTrainingDetails = async () => {
  try {
    const response = await api.post('/trainings/v1.0/viewCandidateTrainingDetails', {}, {
      withCredentials: true, // Keep this if your backend needs cookies/session
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching candidate training details:", error);
    throw error;
  }
};

// fetchAllFeedbackDetails- Reports
export const fetchAllFeedbackDetails = async () => {
  try {
    const response = await api.post(`/feedback/v1.0/getAllFeedbackDetails`, {}, {
      withCredentials: true, 
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching all feedback details:", error);
    throw error;
  }
};

// fetchUserData- Reports
export const fetchUserData = async () => {
  try {
      const response = await api.post(`/user/v1.0/sendUserData`, {}, {
          withCredentials: true, 
      });
      return response.data; 
  } catch (error) {
      console.error("Error fetching user data:", error);
      throw error; 
  }
};


















// Attach the last created assessment to the selected training
export async function attachAssessmentToTraining(trainingId: any, assessmentId: any) {
  try {
    const payload = {
      trainingId,
      assessmentId,
    };
    
    const response = await api.post('/assessments/v1.0/assignAssessmentToTraining', payload);
    if (response.data.status === 'Success') {
      console.log('Assessment assigned successfully.');
      return response.data;
    } else {
      throw new Error('Failed to assign assessment to training.');
    }
  } catch (error) {
    console.error('Error assigning assessment:', error);
    throw error;
  }
}

export const getMarks = async (trainingId: number, candidateId: number) => {
  try {
    const payload = {
      TrainingID: trainingId,
      CandidateID: candidateId,
    };

    const response = await api.post('/getMarks', payload);

    if (response.data.Status === "Success") {
      return response.data;
    } else {
      console.error('Error:', response.data.Status);
      return null;
    }
  } catch (error) {
    console.error('Error fetching marks data:', error);
    return null;
  }
};
