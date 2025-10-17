// ZonalManagerDashboard
import React, { useEffect, useState } from 'react';
import { getMissedTrainingCandidates } from '../../Services/api'; 

interface MissedTrainingCandidate {
  CandidateID: string; 
  CandidateName: string;
  MissedCount: number;
}

const TrainingMissedCandidatesTable: React.FC = () => {
  const [candidates, setCandidates] = useState<MissedTrainingCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
        const fetchMissedTrainingCandidates = async () => {
          try {
            const data = await getMissedTrainingCandidates();
            setCandidates(data.missedCandidates || []); 
          } catch (error: unknown) {
            if (error instanceof Error) {
              setError(error.message);
            } else {
              setError("An unknown error occurred.");
            }
          } finally {
            setLoading(false);
          }
        };   
    fetchMissedTrainingCandidates();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white dark:bg-slate-800 border border-gray-200">
        <thead>
          <tr className="w-full bg-gray-200 text-gray-700 uppercase text-sm leading-normal">
            <th className="py-3 px-6 text-left">Candidate ID</th>
            <th className="py-3 px-6 text-left">Candidate Name</th>
            <th className="py-3 px-6 text-left">Missed Count</th>
          </tr>
        </thead>
        <tbody className="text-gray-600 dark:text-slate-200 text-sm font-light">
          {candidates.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-3 px-6 text-center">No missed training candidates found.</td>
            </tr>
          ) : (
            candidates.map((candidate) => (
              <tr key={candidate.CandidateID} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6">{candidate.CandidateID}</td>
                <td className="py-3 px-6">{candidate.CandidateName}</td>
                <td className="py-3 px-6">{candidate.MissedCount}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TrainingMissedCandidatesTable;
