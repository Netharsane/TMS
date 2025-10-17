// Trainings, Progress
import React from 'react';

interface StatusProps {
  status: string;
  type: 'candidate' | 'training';
}

const getStatusClass = (status: string, type: 'candidate' | 'training') => {
  if (type === 'candidate') {
    switch (status) {
      case 'CDS1':
        return 'bg-purple-500 text-white';
      case 'Pending Code':
        return 'bg-red-500 text-white';
      case 'Training Path':
        return 'bg-blue-500 text-white';
      case 'Completed':
        return 'bg-green-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  } else if (type === 'training') {
    switch (status) {
      case 'Scheduled':
        return 'bg-blue-500 text-white';
      case 'In Progress':
        return 'bg-yellow-500 text-white';
      case 'Cancelled':
        return 'bg-red-500 text-white';
      case 'Completed':
        return 'bg-green-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  }
  return 'bg-gray-400 text-white';
};

const Status: React.FC<StatusProps> = ({ status, type }) => {
  const statusClass = getStatusClass(status, type);

  return (
    <span className={`px-2 py-1.5 text-sm rounded ${statusClass} inline-flex  items-center text-center `}
    style={{ width: 'fit-content', height: 'fit-content' }}>
      {status}
    </span>
  );
};

export default Status;
