//Milestones
import React, { useEffect, useState } from 'react';
import Button from '../Components/Button';
import { useNavigate } from 'react-router-dom';
import { getCandidates, getMilestoneProgressData, getProjectNames } from '../Services/api';
import SearchBar from '../Components/SearchBar';
import LoadingSpinner from '../Components/LoadingSpinner';
import { Tooltip } from '@mui/material';

type UserRole = 'Admin' | 'Trainer' | 'Zonal Manager' | '';

const getProgressBarColor = (progress: number) => {
  if (progress >= 75) return 'bg-teal-600';
  if (progress >= 50 && progress < 75) return 'bg-purple-600';
  if (progress >= 25 && progress < 50) return 'bg-orange-600';
  return 'bg-red-800';
};

interface Project {
  ProjectID: number;
  ProjectName: string;
}

interface Candidate {
  CandidateID: string;
  Name: string;
  NIC: string;
  Zone?: string;
  Projects: { ProjectID: number; ProjectName: string; OverallPercentage: number }[];
}

const Milestones: React.FC = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [projectNames, setProjectNames] = useState<Project[]>([]);
  const [progressData, setProgressData] = useState<any[]>([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const userRole = localStorage.getItem('role') as UserRole; 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCandidates = async () => {
      setLoading(true);
      try {
        const response = await getCandidates();
        if (response.Status === 'Success') {
          const candidatesWithProjects = response.output.map((candidate: any) => ({
            ...candidate,
            Projects: projectNames.map((project) => ({
              ProjectID: project.ProjectID,
              ProjectName: project.ProjectName,
            })),
          }));
          setCandidates(candidatesWithProjects);
        } else {
          console.error('Failed to fetch candidates:', response.Status);
        }
      } catch (error) {
        console.error('Error fetching candidates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, [projectNames]);

  useEffect(() => {
    const fetchProjectNames = async () => {
      setLoading(true);
      try {
        const response = await getProjectNames();
        if (response.Status === 'Success') {
          setProjectNames(response.ProjectNames); // Setting project data with both ProjectID and ProjectName
        } else {
          console.error('Failed to fetch project names:', response.Status);
        }
      } catch (error) {
        console.error('Error fetching project names:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectNames();
  }, []);

  useEffect(() => {
    const fetchMilestoneProgressData = async () => {
      const progress = await getMilestoneProgressData();
      setProgressData(progress);
    };

    fetchMilestoneProgressData();
  }, []); // Fetch milestone progress data when the component mounts

  // Add progress data to the candidates
  const candidatesWithProgress = candidates.map((candidate) => ({
    ...candidate,
    Projects: candidate.Projects.map((project) => {
      const progress = progressData.find(
        (p) => p.CandidateID === candidate.CandidateID && p.ProjectID === project.ProjectID
      );
      return {
        ...project,
        OverallPercentage: progress ? progress.OverallPercentage : 0, // Fallback to 0 if no progress data is found
      };
    }),
  }));

  const filteredCandidates = candidatesWithProgress.filter(candidate => {
    const queryLower = searchQuery.toLowerCase();
    return candidate.Name.toLowerCase().includes(queryLower);
  });

  const handleViewBreakdown = (candidateID: string, projectName: string, projectID: number, Name: string) => {
    // Store candidateID in localStorage
    localStorage.setItem('candidateID', candidateID);
    localStorage.setItem('projectID', projectID.toString());
    localStorage.setItem('Name', Name);
    navigate('/breakdown', { state: { projectName, candidateID, Name } });
  };

  // Handle add milestone button click (for trainers only)
  const handleAddMilestone = () => {
    navigate('/add_milestone'); 
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="ml-20">
      <div className="flex justify-between mb-5 mt-1">
       <div>
       <Tooltip title="You can search by Candidate Name" arrow>
          <span> 
            <SearchBar onSearch={setSearchQuery} className="mr-8 mt-2 ml-auto" />
          </span>
        </Tooltip>
       </div>
        <div className="flex space-x-2 lg:space-x-5">
          {/* Add Milestone Button only for trainers */}
        {userRole === 'Trainer' && (
          <Button onClick={handleAddMilestone} className="mb-4">
            Update Milestone
          </Button>
        )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredCandidates.map((candidate, index) => (
          <div key={index} className="p-6 my-3 mx-2 bg-slate-100 shadow-lg rounded-xl dark:bg-slate-900 dark:text-gray-400 border">
            <h2 className="text-lg font-semibold mb-4">{candidate.Name}</h2>
            <div className="text-sm font-semibold mb-2">Progress</div>
            {candidate.Projects.map((project, idx) => (
              <div key={idx} className="relative pt-1 mt-4">
                <div className="flex mb-2 items-center text-xs font-medium">
                  {project.ProjectName || `Project ${idx + 1}`} -  {/* Project name */}
                  <div className="font-bold flex item-center text-xs text-green-800 dark:text-green-500">
                    {project.OverallPercentage}%
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full">
                  <div
                    className={`text-xs font-semibold text-white text-center p-0.5 leading-none rounded-full ${getProgressBarColor(project.OverallPercentage)}`}
                    style={{ width: `${project.OverallPercentage}%` }}
                  >
                    &nbsp;
                  </div>
                </div>
                <Button
                  onClick={() =>
                    handleViewBreakdown(candidate.CandidateID, project.ProjectName, project.ProjectID, candidate.Name)
                  }
                  className="mt-2"
                >
                  View Breakdown
                </Button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Milestones;
