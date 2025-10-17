//Training - CreateTraining - email , Training - EditTrainings - email 
import React, { useState, useEffect } from 'react';
import { submitAttendance } from '../Services/api';
import { useLocation } from 'react-router-dom';

const AttendanceConf: React.FC = () => {
  const [confirmationStatus, setConfirmationStatus] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [trainingId, setTrainingId] = useState<string>('');
  const [candidateId, setCandidateId] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>(''); 
  const [errorMessage, setErrorMessage] = useState<string>(''); 
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false); 
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false); 
  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    setTrainingId(queryParams.get('trainingId') || '');
    setCandidateId(queryParams.get('candidateId') || '');
  }, [location.search]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(''); 
    // Validation: Check if "No" is selected but no reason provided
    if (confirmationStatus === 'No' && !rejectionReason.trim()) {
      setErrorMessage('Please provide a reason for rejecting the invitation.');
      return; 
    }
    setIsSubmitting(true);
    setIsSubmitted(true);

    try {
      const response = await submitAttendance(trainingId, candidateId, confirmationStatus, rejectionReason);
      if (response.Status === 'Success') {
        setSuccessMessage('Attendance confirmed successfully.');
        setErrorMessage('');

        setTimeout(() => {
          window.close();
        }, 2000); 
      } else {
        setErrorMessage('Failed to submit attendance.');
        setSuccessMessage('');
      }
    } catch (error) {
      setErrorMessage('An error occurred while confirming attendance.');
      setSuccessMessage('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md border-2"
      >
        <h2 className="text-3xl font-bold mb-10 text-center text-gray-800">
          Confirm Your Attendance
        </h2>

        <div className="mb-6 p-4 text-gray-800 text-center bg-slate-100 rounded-lg shadow-md">
          Can we count on your participation in this impactful training session?
        </div>

        <div className="mb-6 flex justify-center space-x-10">
          <button
            type="button"
            className={`py-2 px-6 rounded ${confirmationStatus === 'Yes' ? 'bg-amber-500 text-white text-lg shadow-xl' : 'bg-amber-300 text-slate-800 text-xl'}`}
            onClick={() => setConfirmationStatus('Yes')}
            disabled={isSubmitted} 
          >
            Yes
          </button>
          <button
            type="button"
            className={`py-2 px-6 rounded ${confirmationStatus === 'No' ? 'bg-amber-500 text-white text-lg shadow-xl' : 'bg-amber-300 text-slate-800 text-xl'}`}
            onClick={() => setConfirmationStatus('No')}
            disabled={isSubmitted} 
          >
            No
          </button>
        </div>

        {confirmationStatus === 'No' && !isSubmitted && (
          <div className="mb-6">
            <label className="block text-gray-700 text-lg font-bold mb-2">
              Why reject the invitation?
            </label>
            <textarea
              className="w-full border-2 border-CustomYellow p-4 rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500"
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a reason..."
              disabled={isSubmitted} 
            >
            </textarea>
          </div>
        )}

        {/* Success or Error message display */}
        {successMessage && (
          <div className="text-green-500 text-center mb-6">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="text-red-500 text-center mb-6">
            {errorMessage}
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="submit"
            className={`bg-CustomYellow text-white text-lg py-3 px-8 rounded-lg shadow-md focus:outline-none transition-transform duration-300 ease-in-out transform hover:scale-110 hover:shadow-xl ${
              !confirmationStatus ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            disabled={isSubmitting || isSubmitted || !confirmationStatus} 
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AttendanceConf;
