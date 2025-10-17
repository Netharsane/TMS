// Milestones (View Breakdown)
import { useEffect, useState } from 'react';
import { FaMoon } from 'react-icons/fa';
import { MdSunny } from 'react-icons/md';
import { useLocation } from 'react-router-dom';
import { fetchMilestonesByProjectName } from '../Services/api';
import BreakdownChart from '../Components/Charts/BreakdownChart';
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

const Breakdown = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const { state } = useLocation();
  const projectName = state?.projectName || 'No Project Selected';
  const candidateID = state?.candidateID || 'No candidateID Selected';
  const Name = state?.Name || 'Candidate Name Not found';
  const [loading, setLoading] = useState(true);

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


  const totalTarget = milestones.reduce((sum, item) => sum + item.total, 0);
  const totalAchieved = milestones.reduce((sum, item) => sum + item.candidates[0]?.achieved , 0);
  const overallPercentage = totalTarget > 0 ? ((totalAchieved / totalTarget) * 100).toFixed(2) : "N/A";
  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  if (loading) return <LoadingSpinner />;

  return (
    <div className={`p-4 sm:p-6 lg:p-10 h-full ${isDarkMode ? "bg-gray-900 text-white" : "bg-slate-50 text-black"}`}>
      <div className="absolute top-5 right-5 mb-5">
        <div className="relative flex items-center">
          <label htmlFor="toggle" className="flex items-center cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                id="toggle"
                className="sr-only"
                checked={isDarkMode}
                onChange={toggleDarkMode}
              />
              <div className={`${isDarkMode ? "bg-CustomYellow " : "bg-gray-200"} block w-14 px-1 h-8 rounded-full`}></div>
              <div
                className={`absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform duration-300 ${
                  isDarkMode ? "translate-x-[25px]" : "translate-x-0"
                }`}
              ></div>
              <div className="absolute inset-y-0 left-1 flex items-center transition-all duration-300 pointer-events-none">
                {isDarkMode ? (
                  <FaMoon className="h-5 w-5 text-gray-900 ml-[27px]" />
                ) : (
                  <MdSunny className="h-5 w-5 text-yellow-400 ml-[2px]" />
                )}
              </div>
            </div>
          </label>
        </div>
      </div>
      
      <div className={`${isDarkMode ? "text-blue-400" : "text-blue-700"} mt-8 p-1 text-lg ml-2 font-semibold `}>
          Candidate Name : {Name}
        </div>

      <div className={`${isDarkMode ? "bg-slate-800" : "bg-slate-100"} mt-10 p-10 h-full`}>
        <h1 className="text-3xl font-bold mb-5 text-center">{`Milestone Tracker for ${projectName}`}</h1>

        <table className="w-11/12 border-collapse border-4 border-slate-300 mt-12 mx-auto">
          <thead>
            <tr className={`${isDarkMode ? "bg-slate-900 text-slate-100" : "bg-slate-200 text-slate-900"}`}>
              <th className="border-2 border-gray-300 py-4">Milestones</th>
              <th className="border-2 border-gray-300 py-4">Target</th>
              <th className="border-2 border-gray-300 py-4">Achieved</th>
              <th className="border-2 border-gray-300 py-4">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((item, index) => {
              const percentage = item.total > 0 ? ((item.candidates[0]?.achieved) / item.total * 100).toFixed(2) : "N/A";

              return (
                <tr key={index}>
                  <td className="border border-gray-300 py-2 px-12">{item.milestonename}</td>
                  {/* <td className="border border-gray-300 p-2 text-center">{item.milestoneid}</td> */}
                  <td className="border border-gray-300 p-2 text-center">{item.total}</td>
                  <td className="border border-gray-300 p-2 text-center">{item.candidates[0]?.achieved || "0"}</td>
                  <td className="border border-gray-300 p-2 text-center">{percentage}%</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className={`${isDarkMode ? "bg-gray-800 text-white" : "bg-slate-100 text-black"} font-bold`}>
              <td className="border-double border-4 border-gray-300 py-2 px-5 text-center">Total</td>
              <td className="border-double border-4 border-gray-300 p-2 text-center">{totalTarget}</td>
              <td className="border-double border-4 border-gray-300 p-2 text-center">{totalAchieved}</td>
              <td className="border-double border-4 border-gray-300 p-2 text-center">{overallPercentage}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div className={`${isDarkMode ? "bg-slate-800" : "bg-slate-100"} mt-14 p-2 sm:p-5 md:p-10 h-full`}>
        <h1 className="text-3xl font-bold mb-10 text-center">Milestone Progress</h1>
          <BreakdownChart projectName={projectName} candidateId={candidateID} isDarkMode={isDarkMode} />
      </div>
    </div>
  );
};

export default Breakdown;
