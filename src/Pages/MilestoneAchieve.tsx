// Milestones (Update Milestone) - AddMilestones
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchMilestonesByProjectName, updateAchieved } from '../Services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faCheck } from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../Components/LoadingSpinner';

type Candidate = {
  candidateid: number;
  achieved: number;
};

type Milestone = {
  milestoneid: number;
  milestonename: string;
  total: number;
  candidates: Candidate[];
};

const MilestoneAchieve = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const { state } = useLocation();
  const [editableAchieved, setEditableAchieved] = useState<number | null>(null);
  const [editingMilestoneId, setEditingMilestoneId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  
  const projectName = state?.projectName || 'No Project Selected';
  const candidateID = state?.candidateID || 'No candidateID Selected';
  const Name = state?.Name || 'Candidate Name Not found';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await fetchMilestonesByProjectName(projectName, candidateID);
        setMilestones(data);
      } catch (error) {
        console.error("Error fetching milestones:", error);
      } finally {
        setLoading(false);
      }
    };
    if (projectName && candidateID) fetchData();
  }, [projectName, candidateID]);

  const handleEditClick = (milestoneId: number, currentAchieved: number) => {
    setEditingMilestoneId(milestoneId);
    setEditableAchieved(currentAchieved);
  };

  const handleAchievedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditableAchieved(Number(e.target.value));
  };

  const handleSaveClick = async (milestoneId: number, candidateID: number) => {
    try {
      if (editableAchieved !== null) {
        const response = await updateAchieved({ milestoneId, candidateID, achieved: editableAchieved });
        console.log(response);
        setMilestones((prevMilestones) =>
          prevMilestones.map((item) =>
            item.milestoneid === milestoneId
              ? { ...item, candidates: [{ ...item.candidates[0], achieved: editableAchieved }] }
              : item
          )
        );
        setEditableAchieved(null);
        setEditingMilestoneId(null);
      }
    } catch (error) {
      console.error('Error saving milestone:', error);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-4 sm:p-6 lg:p-10 h-full dark:bg-gray-900 dark:text-white bg-slate-50 text-black">
      <div className="mt-8 p-1 text-lg ml-2 font-semibold dark:text-blue-400 text-blue-700">
        Candidate Name: {Name}
      </div>
      <div className="mt-10 p-10 h-full dark:bg-slate-800 bg-slate-100">
        <h1 className="text-3xl font-bold mb-5 text-center">{`Milestone for ${projectName}`}</h1>
        <table className="w-11/12 border-collapse border-4 border-slate-300 mt-12 mx-auto">
          <thead>
            <tr className="bg-slate-200 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
              <th className="border-2 border-gray-300 py-4">Milestones</th>
              <th className="border-2 border-gray-300 py-4">Target</th>
              <th className="border-2 border-gray-300 py-4">Achieved</th>
              <th className="border-2 border-gray-300 py-4">Edit</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((item, index) => {
              const isEditing = editingMilestoneId === item.milestoneid;
              return (
                <tr key={index}>
                  <td className="border border-gray-300 py-2 px-12">{item.milestonename}</td>
                  <td className="border border-gray-300 p-2 text-center">{item.total}</td>
                  <td className="border border-gray-300 p-2 text-center">
                    {isEditing ? (
                      <input
                        type="number"
                        value={editableAchieved !== null && editableAchieved >= 0 ? editableAchieved : ''}  // Only allow non-negative values
                        onChange={handleAchievedChange}
                        className="w-20 border rounded px-2 py-1 bg-white dark:bg-slate-900 text-center"
                      />
                    ) : (
                      (item.candidates[0]?.achieved >= 0 ? item.candidates[0]?.achieved : "0")  // Display '0' if achieved is less than 0
                    )}
                  </td>
                  <td className="border border-gray-300 p-2 text-center">
                    <button
                      onClick={() =>
                        isEditing
                          ? handleSaveClick(item.milestoneid, candidateID)
                          : handleEditClick(item.milestoneid, item.candidates[0]?.achieved || 0)
                      }
                      className="bg-blue-500 text-white rounded items-center justify-center w-8 h-8"
                    >
                      <FontAwesomeIcon icon={isEditing ? faCheck : faPenToSquare} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MilestoneAchieve;
