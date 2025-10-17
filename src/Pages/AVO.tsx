// Candidate page
import React, { useEffect, useState } from 'react';
import { getCandidatesForAVO } from '../Services/api';
import { AiOutlineSend } from 'react-icons/ai';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpShortWide, faArrowDownShortWide, faSort } from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../Components/LoadingSpinner';

const AVO: React.FC = () => {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({
    key: '',
    direction: null,
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await getCandidatesForAVO();
        if (data) {
          setCandidates(data);
        } else {
          setError('Failed to fetch candidates.');
        }
      } catch (err) {
        setError('An error occurred while fetching data.');
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    const sortedData = [...candidates].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setCandidates(sortedData);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredCandidates = candidates.filter(candidate => 
    candidate.Name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    candidate.CandidateID.toString().includes(searchQuery.toLowerCase()) || 
    candidate.NIC.toLowerCase().includes(searchQuery.toLowerCase()) ||
    candidate.Designation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedCandidates = filteredCandidates.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  const handleActionClick = (candidateId: string, name: string) => {
    navigate(`/avo-candidate/${candidateId}`, { state: { candidateId, name } });
  };

  return (
    <div className="p-10 bg-slate-50 dark:bg-slate-900">
      <h1 className="text-3xl text-center dark:text-slate-300 font-bold mb-12 mt-5">
        Candidate Details Eligible to Receive a Code
      </h1>

      {/* Search Bar */}
      <div className="flex items-center rounded-full border border-CustomYellow px-2 lg:px-3 w-1/5 h-10 mb-6">
          <input
            className="bg-transparent border-none rounded w-full text-gray-700 dark:text-gray-200 p-2 leading-tight focus:outline-none"
            type="text"
            placeholder="Search..."
            aria-label="Search"
            value={searchQuery}
            onChange={handleSearchChange}
          />
      </div>

      <table className="w-full border-collapse border border-gray-300 mb-10">
        <thead>
          <tr className="bg-slate-200 dark:bg-slate-950 dark:text-slate-100">
            <th 
              className="border border-gray-300 px-4 py-4 cursor-pointer" 
              onClick={() => handleSort('CandidateID')}
            >
              Candidate ID 
              {sortConfig.key === 'CandidateID' 
                ? sortConfig.direction === 'asc' 
                ? <FontAwesomeIcon icon={faArrowUpShortWide} className="ml-2 text-blue-500" /> 
                : <FontAwesomeIcon icon={faArrowDownShortWide} className="ml-2 text-blue-500" /> 
                : <FontAwesomeIcon icon={faSort} className="ml-3" />
              } 
            </th>
            <th 
              className="border border-gray-300 px-4 py-4 cursor-pointer" 
              onClick={() => handleSort('Name')}
            >
              Name
              {sortConfig.key === 'Name' 
                ? sortConfig.direction === 'asc' 
                ? <FontAwesomeIcon icon={faArrowUpShortWide} className="ml-2 text-blue-500" /> 
                : <FontAwesomeIcon icon={faArrowDownShortWide} className="ml-2 text-blue-500" />
                : <FontAwesomeIcon icon={faSort} className="ml-3" />
              } 
            </th>
            <th className="border border-gray-300 px-4 py-4">NIC</th>
            <th className="border border-gray-300 px-4 py-4">AVO</th>
            <th className="border border-gray-300 px-4 py-4">Code</th>
            <th 
              className="border border-gray-300 px-4 py-4 cursor-pointer" 
              onClick={() => handleSort('Designation')}
            >
              Designation
              {sortConfig.key === 'Designation' 
                ? sortConfig.direction === 'asc' 
                ? <FontAwesomeIcon icon={faArrowUpShortWide} className="ml-2 text-blue-500" />  
                : <FontAwesomeIcon icon={faArrowDownShortWide} className="ml-2 text-blue-500" />  
                : <FontAwesomeIcon icon={faSort} className="ml-3" />
              } 
            </th>
            <th className="border border-gray-300 px-4 py-4">Zone</th>
            <th className="border border-gray-300 px-4 py-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedCandidates.map((candidate) => (
            <tr key={candidate.CandidateID} className="hover:bg-blue-50 hover:dark:bg-slate-800">
              <td className="border border-gray-300 text-center py-2 dark:text-slate-400">{candidate.CandidateID}</td>
              <td className="border border-gray-300 text-center py-2 dark:text-slate-400">{candidate.Name}</td>
              <td className="border border-gray-300 text-center py-2 dark:text-slate-400">{candidate.NIC}</td>
              <td className="border border-gray-300 px-4 py-2 text-center ">{candidate.AVO ? '✔️' : '❌'}</td>
              <td className="border border-gray-300 px-4 py-2 text-center">{candidate.Code ? '✅' : '❌'}</td>
              <td className="border border-gray-300 text-center py-2 dark:text-slate-400">{candidate.Designation}</td>
              <td className="border border-gray-300 text-center py-2 dark:text-slate-400">{candidate.Zone}</td>
              <td className="border border-gray-300 px-4 py-2 text-center">
                <button
                  className={`text-blue-500 hover:text-blue-800 ${candidate.Code ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                  onClick={() => candidate.Code ? undefined : handleActionClick(candidate.CandidateID, candidate.Name)}
                  disabled={!!candidate.Code}
                >
                  <AiOutlineSend size={20} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="text-center items-center mt-5">
        <button
          className="px-4 py-2  bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded disabled:opacity-50"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          ◀ Prev
        </button>

        <span className="text-lg dark:text-slate-100 m-8">
          Page {currentPage} of {totalPages}
        </span>

        <button
          className="px-4 py-2  bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded disabled:opacity-50"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
};

export default AVO;