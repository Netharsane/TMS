// Feedback
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getFeedbackDetails } from '../Services/api';
import LoadingSpinner from '../Components/LoadingSpinner';
import Button from '../Components/Button';
import SearchBar from '../Components/SearchBar';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faFaceSmile,
  faFaceFrown,
  faFaceMeh,
  faFaceAngry,
  faFaceLaugh,
} from "@fortawesome/free-solid-svg-icons";
import * as XLSX from 'xlsx';
import { Tooltip } from '@mui/material';

const ViewFeedback: React.FC = () => {
  const { trainingId } = useParams<{ trainingId: string }>();
  const [feedbackData, setFeedbackData] = useState<any[]>([]);
  const [filteredFeedbackData, setFilteredFeedbackData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<string>('');

  useEffect(() => {
    const fetchFeedbackDetails = async () => {
      if (!trainingId) return;

      try {
        const response = await getFeedbackDetails(Number(trainingId));
        if (response.status === "Success") {
          setFeedbackData(response.feedbacks);
          setFilteredFeedbackData(response.feedbacks);
        } else {
          setError("Failed to fetch feedback details.");
        }
      } catch (err) {
        setError("Error fetching feedback details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbackDetails();
  }, [trainingId]);

  const handleSearch = (query: string) => {
    if (query.trim() === '') {
      setFilteredFeedbackData(feedbackData);
    } else {
      const filtered = feedbackData.filter(feedback =>
        feedback.candidate_name.toLowerCase().includes(query)
      );
      setFilteredFeedbackData(filtered);
    }
  };

  const handleSort = (option: string) => {
    setSortOption(option);
    let sortedData = [...filteredFeedbackData];

    switch (option) {
      case 'name':
        sortedData.sort((a, b) => a.candidate_name.localeCompare(b.candidate_name));
        break;
      case 'date':
        sortedData.sort((a, b) => new Date(a.feedback_date).getTime() - new Date(b.feedback_date).getTime());
        break;
      case 'rating':
        sortedData.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sortedData = [...feedbackData];
    }

    setFilteredFeedbackData(sortedData);
  };

  const getRatingIcon = (rating: number) => {
    switch (rating) {
      case 5:
        return <FontAwesomeIcon icon={faFaceLaugh} className="text-CustomYellow" size="lg" />;
      case 4:
        return <FontAwesomeIcon icon={faFaceSmile} className="text-CustomYellow" size="lg" />;
      case 3:
        return <FontAwesomeIcon icon={faFaceMeh} className="text-CustomYellow" size="lg" />;
      case 2:
        return <FontAwesomeIcon icon={faFaceFrown} className="text-CustomYellow" size="lg" />;
      case 1:
        return <FontAwesomeIcon icon={faFaceAngry} className="text-CustomYellow" size="lg" />;
      default:
        return null;
    }
  };

  const downloadExcel = () => {
    if (!feedbackData.length) return;

    const workbook = XLSX.utils.book_new();
    const worksheetData = [
      ['Candidate Name', 'Feedback Date', 'Trainer Feedback', 'Training Feedback', 'Training Usefulness Feedback', 'Training Facilities Feedback', 'Additional Feedback', 'Rating'],
      ...feedbackData.map(feedback => [
        feedback.candidate_name,
        feedback.feedback_date,
        feedback.trainer_feedback,
        feedback.training_feedback,
        feedback.training_usefulness_feedback,
        feedback.training_facilities_feedback,
        feedback.additional_feedback,
        feedback.rating,
      ]),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Feedbacks');
    XLSX.writeFile(workbook, `feedbacks_${trainingId}.xlsx`);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!feedbackData.length) return <div>No feedbacks available for this training.</div>;

  return (
    <div className="min-h-screen w-full flex flex-col p-6 bg-gray-50 dark:bg-slate-800 rounded-md">
      <h1 className="text-2xl md:text-3xl font-semibold mb-10 text-center dark:text-slate-300 mt-4">
        Feedbacks for Training ID : {trainingId}
      </h1>

      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-6 space-y-6 lg:space-y-0">
        <Tooltip title="You can search by Candidate Name" arrow>
          <span> 
            <SearchBar onSearch={handleSearch} className="mr-8 mt-2 ml-auto" />
          </span>
        </Tooltip>
        <div className="flex items-center w-1/2 sm:w-1/3 lg:w-1/6 mt-4">
          <select
            value={sortOption}
            onChange={(e) => handleSort(e.target.value)}
            className="flex items-center rounded-lg border border-CustomYellow px-2 lg:px-3 w-full h-10 bg-transparent text-slate-700 dark:text-slate-300"        >
            <option 
              value=""
              className="items-center px-2 lg:px-3 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 " 
            >
              Sort By
            </option>
            <option 
              value="name"
              className="items-center px-2 lg:px-3 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 " 
            >
              Candidate Name
            </option>
            <option 
              value="date"
              className="items-center px-2 lg:px-3 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 " 
            >
              Feedback Date
            </option>
            <option 
              value="rating" 
              className="items-center px-2 lg:px-3 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 " 
            >
              Rating
            </option>
          </select>
        </div>
        <Button onClick={downloadExcel} className='w-1/2 sm:w-1/5 lg:w-full'>
          Download
          <FontAwesomeIcon icon={faDownload} className="ml-2" />
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-blue-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-700 rounded-lg shadow-md dark:text-slate-300 overflow-x-auto mt-6">
          <thead>
            <tr className="bg-slate-200 dark:bg-slate-900">
              {['Candidate Name', 'Feedback Date', 'Trainer Feedback', 'Training Feedback', 'Training Usefulness Feedback', 'Training Facilities Feedback', 'Additional Feedback', 'Rating'].map((header) => (
                <th key={header} className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 dark:bg-slate-950 bg-slate-200 text-center text-sm font-bold text-slate-700 dark:text-slate-300">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredFeedbackData.map((feedback, index) => (
              <tr key={index}>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.candidate_name}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.feedback_date}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.trainer_feedback}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.training_feedback}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.training_usefulness_feedback}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.training_facilities_feedback}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center">{feedback.additional_feedback}</td>
                <td className="border-b border-slate-300 dark:border-slate-200 px-4 py-2 text-slate-700 dark:text-slate-300 text-center text-2xl">{getRatingIcon(feedback.rating)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewFeedback;
