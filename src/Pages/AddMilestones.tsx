// Milestones (Update Milestone)
import React, { useEffect, useState } from 'react';
import Button from '../Components/Button';
import { useNavigate } from 'react-router-dom';
import { getCandidates, getMilestoneProgressData, getProjectNames } from '../Services/api';
import SearchBar from '../Components/SearchBar';
import LoadingSpinner from '../Components/LoadingSpinner';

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

const AddMilestones: React.FC = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [projectNames, setProjectNames] = useState<Project[]>([]);
  const [progressData, setProgressData] = useState<any[]>([]); 
  const [searchQuery, setSearchQuery] = useState('');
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
      try {
        const response = await getProjectNames();
        if (response.Status === 'Success') {
          setProjectNames(response.ProjectNames); 
        } else {
          console.error('Failed to fetch project names:', response.Status);
        }
      } catch (error) {
        console.error('Error fetching project names:', error);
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
  }, []); 

  // Add progress data to the candidates
  const candidatesWithProgress = candidates.map((candidate) => ({
    ...candidate,
    Projects: candidate.Projects.map((project) => {
      const progress = progressData.find(
        (p) => p.CandidateID === candidate.CandidateID && p.ProjectID === project.ProjectID
      );
      return {
        ...project,
        OverallPercentage: progress ? progress.OverallPercentage : 0, 
      };
    }),
  }));

  const filteredCandidates = candidatesWithProgress.filter(candidate => {
    const queryLower = searchQuery.toLowerCase();
    return candidate.Name.toLowerCase().includes(queryLower);
  });

  const handleViewBreakdown = (candidateID: string, projectName: string, projectID: number, Name: string) => {
    localStorage.setItem('candidateID', candidateID);
    localStorage.setItem('projectID', projectID.toString());
    localStorage.setItem('Name', Name);
    navigate('/add_achieve', { state: { projectName, candidateID, Name } });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="ml-20">
      <div className="flex justify-between mb-5 mt-1">
        <SearchBar onSearch={setSearchQuery} className="mr-2" /> 
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCandidates.map((candidate, index) => (
          <div
            key={index}
            className="p-6 my-4 mx-2 bg-slate-100 shadow-md rounded-lg border border-gray-200 dark:bg-slate-900 dark:text-gray-400"
          >
            {/* Candidate Name */}
            <h2 className="text-2xl text-center font-semibold text-gray-800 dark:text-gray-100 mb-6">
              {candidate.Name}
            </h2>
            
            {/* Project List */}
            <div className="gap-4 flex-wrap justify-center">
              {candidate.Projects.map((project, idx) => (
                <div key={idx} className="flex justify-center mb-2">                  
                  <Button
                    onClick={() =>
                      handleViewBreakdown(candidate.CandidateID, project.ProjectName, project.ProjectID, candidate.Name)
                    }
                    className="w-32 hover:bg-yellow-400 text-white py-2 px-4 rounded-md text-center transition duration-300"
                  >
                    {project.ProjectName || `Project ${idx + 1}`}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  
};

export default AddMilestones;