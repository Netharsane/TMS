// Candidates- viewCandidate
import React, { useEffect, useState } from 'react';
import Table from '../Components/Tables/Table';
import { useParams } from 'react-router-dom';
import Button from '../Components/Button';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { getFeedbackDetailsByCandidateId } from '../Services/api';
import * as XLSX from 'xlsx'; 
import { useLocation } from 'react-router-dom';

const ViewFeedbackI: React.FC = () => {
  const { CandidateID } = useParams<{ CandidateID: string }>();
  const [feedbackData, setFeedbackData] = useState<any[]>([]);
  const [candidateName, setCandidateName] = useState('');
  const location = useLocation();
  const state = location.state as { candidateName?: string };
  const [candidateNames, setCandidateNames] = useState(state?.candidateName || '');

  const FeedbackColumn = [
    { label: 'Date', field: 'feedback_date' },
    { label: 'Trainer Name', field: 'trainer_name' },
    { label: 'Training Name', field: 'training_name' },
    { label: 'Trainer Feedback', field: 'trainer_feedback' },
    { label: 'Training Feedback', field: 'training_feedback' },
    { label: 'Training Usefulness Feedback', field: 'training_usefulness_feedback' },
    { label: 'Training Facilities Feedback', field: 'training_facilities_feedback' },
    { label: 'Additional Feedback', field: 'additional_feedback' },
    { label: 'Rating', field: 'rating' }
  ];

  useEffect(() => {
    const fetchFeedbackData = async () => {
      if (CandidateID) {
        try {
          const response = await getFeedbackDetailsByCandidateId(CandidateID);
          setFeedbackData(response.feedbacks || []);

          // Set candidate name from the first feedback if available
          if (response.feedbacks && response.feedbacks.length > 0) {
            setCandidateName(response.feedbacks[0].candidate_name);
          }
          if (!candidateNames && response.feedbacks && response.feedbacks.length > 0) {
            setCandidateNames(response.feedbacks[0].candidate_name);
          }
          
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      }
    };

    fetchFeedbackData();
  }, [CandidateID]);

  const downloadExcel = () => {
    if (!feedbackData.length) return;

    // Create a new workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheetData = [
      FeedbackColumn.map(col => col.label), // Header row
      ...feedbackData.map(feedback => FeedbackColumn.map(col => feedback[col.field])) // Data rows
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Feedbacks');

    // Write the workbook and download it as an Excel file
    XLSX.writeFile(workbook, `feedbacks_${CandidateID}.xlsx`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 bg-gray-100 dark:bg-gray-800 rounded-md">
      <div className="grid grid-cols-1 gap-5">
        <div className="p-6 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300">
          <h2 className="text-2xl font-semibold mb-6 text-center dark:text-slate-300">Feedbacks</h2>
          <div className="flex flex-cols-2 justify-between gap-10">
            <div>
              <label className="text-lg font-semibold mb-2 dark:text-slate-300">
                Candidate Name :
              </label>
              <span className="text-md ml-2 text-blue-600 dark:text-blue-400 font-medium">
                {candidateName || candidateNames}
              </span>
            </div>
            <div className="justify-end mb-10">
              <Button onClick={downloadExcel} className="ml-2">
                Download <FontAwesomeIcon icon={faDownload} />
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table columns={FeedbackColumn} data={feedbackData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewFeedbackI;
