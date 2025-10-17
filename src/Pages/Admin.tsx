// Admin
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faPenToSquare, faTrash, faCheck, faEye  } from '@fortawesome/free-solid-svg-icons';
import {faEye  } from '@fortawesome/free-solid-svg-icons';
import Button from '../Components/Button';
import Table1 from '../Components/Tables/Table1';
// import { getProjectNames, getMilestonesByProject, getUserCountByUserRole, updateMilestoneInDatabase, createMilestone, deleteMilestoneFromDatabase, createProject  } from '../Services/api';
import { getUserCountByUserRole } from '../Services/api';

// interface MilestoneData {
//   milestoneId: string;
//   milestoneName: string;
//   points: number;
//   activity: number;
//   total: number;
//   isSaved: boolean;
// }

export interface UserData {
  user: string;
  total: string;
}

const UserColumns = (navigate: ReturnType<typeof useNavigate>) => [
  { label: 'User', field: 'user' },
  { label: 'Total', field: 'total' },
  {
    label: 'Action',
    field: 'actions',
    cell: (row: UserData) => (
      <div className="flex justify-center space-x-3">
        <div
          className="bg-CustomPurple h-8 w-8 rounded-full flex items-center justify-center font-semibold text-white ml-2 hover:text-mycolor hover:border-2 hover:border-mycolor hover:cursor-pointer"
          onClick={() => navigate(`/view_user`, { state: { role: row.user } })}
        >
          <FontAwesomeIcon icon={faEye} />
        </div>
      </div>
    ),
  },
];

const Admin: React.FC = () => {
  const [searchQuery] = useState('');
  const [userData, setUserData] = useState<UserData[]>([]);
  // const [milestones, setMilestones] = useState<MilestoneData[]>([]);
  // const [projectNames, setProjectNames] = useState<string[]>([]);
  // const [selectedProject, setSelectedProject] = useState<string | null>(null); 
  const navigate = useNavigate();
  // const [newProjectName, setNewProjectName] = useState<string>(''); 

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await getUserCountByUserRole();
        const updatedUserData = response.map((item: any) => ({
          user: item.UserRole,
          total: item.UserCount.toString(),
        }));
        setUserData(updatedUserData);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();  
  }, []);

  // useEffect(() => {
  //   const fetchProjectNames = async () => {
  //     try {
  //       const response = await getProjectNames();
  //       if (response.Status === 'Success' && Array.isArray(response.ProjectNames)) {
  //         setProjectNames(response.ProjectNames.map((project: { ProjectID: string; ProjectName: string }) => project.ProjectName));
  //       } else {
  //         console.error('Invalid response format:', response);
  //         setProjectNames([]);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching project names:', error);
  //     }
  //   };
    

  //   fetchProjectNames();
  // }, []);

  // const handleProjectChange = async (projectName: string) => {
  //   setSelectedProject(projectName);
  //   try {
  //     const response = await getMilestonesByProject(projectName);
  //     if (response.Status === 'Success') {
  //       setMilestones(response.Milestones.map((milestone: any) => ({
  //         ...milestone,
  //         isSaved: true,
  //       })));
  //     } else {
  //       console.log(response.Status);
  //       setMilestones([]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching milestones:', error);
  //     setMilestones([]);
  //   }
  // };

  // const addNewRow = () => {
  //   setMilestones([
  //     ...milestones,
  //     { milestoneId: '', milestoneName: '', points: 0, activity: 0, total: 0, isSaved: false }
  //   ]);
  // };

  // const deleteRow = async (index: number) => {
  //   const milestone = milestones[index]; 
  //   if (milestone.milestoneId) {
  //     try {      
  //       const response = await deleteMilestoneFromDatabase({ milestoneId: milestone.milestoneId });    
  //       if (response.Status === 'Success') {
  //         setMilestones(milestones.filter((_, i) => i !== index));
  //         notify('Milestone deleted successfully!');
  //       } else {
  //         notify(response.Status);
  //       }
  //     } catch (error) {
  //       console.error('Error deleting milestone:', error);
  //       notify('Error deleting milestone');
  //     }
  //   } else {
  //     setMilestones(milestones.filter((_, i) => i !== index)); 
  //   }
  // };

  // const saveMilestone = async (index: number) => {
  //   try {
  //     const milestone = milestones[index];
  //     if (!milestone.milestoneId) {
  //       const milestoneData = {
  //         milestonename: milestone.milestoneName,
  //         points: milestone.points,
  //         activity: milestone.activity,
  //         projectname: selectedProject,
  //       };
  //       const response = await createMilestone(milestoneData);
  //       if (response.Status === 'Success') {
  //         const updatedMilestones = milestones.map((m, i) =>
  //           i === index ? { ...m, milestoneId: response.milestoneId, isSaved: true } : m
  //         );
  //         setMilestones(updatedMilestones);
  //         notify('Milestone created successfully!');
  //       }
  //     } else {
  //       await updateMilestoneInDatabase(milestone);
  //       const updatedMilestones = milestones.map((m, i) =>
  //         i === index ? { ...m, isSaved: true } : m
  //       );
  //       setMilestones(updatedMilestones);
  //       notify('Milestone updated successfully!');
  //     }
  //   } catch (error) {
  //     console.error('Error saving milestone:', error);
  //     notify('Error saving milestone');
  //   }
  // };
  
  // const editMilestone = (index: number) => {
  //   const updatedMilestones = milestones.map((milestone, i) =>
  //     i === index ? { ...milestone, isSaved: false } : milestone
  //   );
  //   setMilestones(updatedMilestones);
  // };

  // const handleInputChange = (index: number, field: string, value: any) => {
  //   const updatedMilestones = milestones.map((milestone, i) => {
  //     if (i === index) {
  //       const updatedMilestone = { ...milestone, [field]: value };

  //       if (field === 'points' || field === 'activity') {
  //         updatedMilestone.total = updatedMilestone.points * updatedMilestone.activity;
  //       }
  //       return updatedMilestone;
  //     }
  //     return milestone;
  //   });
  //   setMilestones(updatedMilestones);
  // };

  const getFilteredData = (data: UserData[], query: string) => {
    return data.filter((item) =>
      Object.values(item).some((val) => String(val).toLowerCase().includes(query.toLowerCase()))
    );
  };

  // const notify = (message: string) => {
  //   alert(message); 
  // };

  // const handleCreateProject = async () => {
  //   if (!newProjectName) {
  //     alert('Project name cannot be empty!');
  //     return;
  //   }
  //   try {
  //     const response = await createProject({ projectname: newProjectName });
  //     if (response.Status === 'Success') {
  //       setProjectNames([...projectNames, newProjectName]);
  //       setNewProjectName(''); 
  //       notify('New project created successfully!');
  //     } else {
  //       notify(response.Status); 
  //     }
  //   } catch (error) {
  //     console.error('Error creating project:', error);
  //     notify('Error creating project');
  //   }
  // };

  return (
    <div className="p-4 dark:text-slate-200 flex-col">
      {/* User Management */}
      <div className="mb-14 w-4/5 mx-auto">
        <div className="bg-slate-100 dark:bg-slate-900 p-8 rounded-2xl">
          <h1 className="text-3xl font-semibold mb-3">User Management</h1>
          <div className="flex justify-end mb-2">
            <Button onClick={() => navigate('/create_user')}>Add New User</Button>
          </div>
          <div className="overflow-x-auto text-center">
            <Table1 columns={UserColumns(navigate)} data={getFilteredData(userData, searchQuery)} />
          </div>
        </div>
      </div>

      {/* Milestone Setup */}
      {/* <div className="p-4 dark:text-slate-200 flex-col">
        <div className="mb-18 w-4/5 mx-auto">
          <div className="bg-slate-100 dark:bg-slate-900 p-8 rounded-2xl">
            <h1 className="text-3xl font-semibold mb-10">Milestone Setup</h1>
            <div className="flex flex-col items-center mb-4">

              <div className="flex space-x-4 mb-8">
                {projectNames.map((projectName, index) => (
                  <label key={index} className="flex items-center">
                    <input
                      type="radio"
                      name="project"
                      value={projectName}
                      checked={selectedProject === projectName}
                      onChange={() => handleProjectChange(projectName)}
                      className="mr-2"
                    />
                    {projectName}
                  </label>
                ))}
              </div>

              <div className="flex items-center mb-8">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="border rounded px-2 py-1 w-1/2 dark:bg-slate-800 bg-slate-50"
                  placeholder="New Project Name"
                />
                <button
                  onClick={handleCreateProject}
                  className="bg-green-500 text-white px-4 py-2 rounded ml-4"
                >
                  Create Project
                </button>
              </div>
            </div>
            {selectedProject && (
              <div className="flex flex-col items-center">
                <h2 className="text-2xl font-semibold mb-4">
                  Milestones for {selectedProject}
                </h2>
                {milestones.length === 0 ? (
                  <p>No milestones found for the selected project.</p>
                ) : (
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="py-2">Milestone</th>
                        <th className="py-2">Points</th>
                        <th className="py-2">Activity</th>
                        <th className="py-2 px-5">Total</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {milestones.map((milestone, index) => (
                        <tr key={index}>
                          <td className="py-2 text-center">
                            <input
                              type="text"
                              value={milestone.milestoneName}
                              onChange={(e) => handleInputChange(index, 'milestoneName', e.target.value)}
                              className="border rounded px-2 py-1 w-full dark:bg-slate-800 bg-white"
                              disabled={milestone.isSaved}
                            />
                          </td>
                          <td className="py-2 text-center">
                            <input
                              type="number"
                              value={milestone.points}
                              onChange={(e) => handleInputChange(index, 'points', Number(e.target.value))}
                              className="border rounded px-2 py-1 w-11/12 dark:bg-slate-800 text-center bg-white"
                              disabled={milestone.isSaved}
                            />
                          </td>
                          <td className="py-2 text-center">
                            <input
                              type="number"
                              value={milestone.activity}
                              onChange={(e) => handleInputChange(index, 'activity', Number(e.target.value))}
                              className="border rounded px-2 py-1 w-11/12 dark:bg-slate-800 text-center bg-white"
                              disabled={milestone.isSaved}
                            />
                          </td>
                          <td className="py-2 text-center">
                            {milestone.total}
                          </td>
                          <td className="py-2 text-center">
                            {milestone.isSaved ? (
                              <div className="flex justify-center gap-2 flex-wrap">
                                <button
                                  onClick={() => editMilestone(index)}
                                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center justify-center w-8 h-8"
                                >
                                  
                                  <FontAwesomeIcon icon={faPenToSquare} />
                                </button>
                                <button
                                  onClick={() => deleteRow(index)}
                                  className="bg-red-500 text-white px-4 py-2 rounded flex items-center justify-center w-8 h-8"
                                >
                                  <FontAwesomeIcon icon={faTrash} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-center">
                                <button
                                  onClick={() => saveMilestone(index)}
                                  className="bg-green-500 text-white px-2 py-1 rounded flex items-center justify-center w-9 h-9"
                                >
                                  <FontAwesomeIcon icon={faCheck} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <button onClick={addNewRow} className="bg-purple-500 text-white px-4 py-2 rounded mt-10">
                  Add New Row
                </button>
              </div>
            )}
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default Admin;