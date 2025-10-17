//candidates- viewCandidate
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Table from '../Components/Tables/Table';
import Button from '../Components/Button';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { fetchAttendanceByCandidateId } from '../Services/api';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { useLocation } from 'react-router-dom';

interface AttendanceRecord {
    AttendanceDate: string;
    AttendanceStatus: string;
    TrainingName: string;
    TrainerName: string;
}

const ViewAttendanceI: React.FC = () => {
    const { CandidateID } = useParams<{ CandidateID: string }>();
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
    const [candidateName, setCandidateName] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const location = useLocation();
    const state = location.state as { candidateName?: string };
    const [candidateNames, setCandidateNames] = useState(state?.candidateName || '');
    
    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(attendanceData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'IndividualAttendance.xlsx');
    };

    const AttendanceColumns = [
        { label: 'Date', field: 'AttendanceDate' },
        { label: 'Attendance Status', field: 'AttendanceStatus' },
        { label: 'Training Name', field: 'TrainingName' },
        { label: 'Trainer Name', field: 'TrainerName' }
    ];

    useEffect(() => {
        const fetchData = async () => {
            if (CandidateID) {
                try {
                    const data = await fetchAttendanceByCandidateId(CandidateID);
                    setCandidateName(data.attendanceRecords[0]?.CandidateName || candidateNames); 
                    setAttendanceData(data.attendanceRecords); 
                    if (!candidateNames && data.feedbacks && data.feedbacks.length > 0) {
                        setCandidateNames(data.feedbacks[0].candidate_name);
                      }
                } catch (err) {
                    setError('Failed to fetch attendance records.');
                }
            }
        };
    
        fetchData();
    }, [CandidateID]);
    
    return (
        <div className="min-h-screen flex flex-col justify-between p-6 bg-gray-100 dark:bg-gray-800 rounded-md">
            <div className="grid grid-cols-1 gap-5 p-8">
                <div className="p-10 bg-white dark:bg-gray-900 shadow-lg rounded-lg dark:text-gray-300">
                    <h2 className="text-2xl font-semibold mb-6 text-center dark:text-slate-300">Attendances</h2>
                    {error && <p className="text-red-500">{error}</p>}
                    <div className='flex flex-cols-2 justify-between gap-10'>
                        <div>
                            <label className="text-lg mb-6 ml-5 text-start text-blue-900 font-semibold dark:text-blue-600">
                                Candidate Name : {candidateName || 'Loading...'}
                            </label>
                        </div>
                       
                        <div className='flex justify-end mr-12'>
                            <Button onClick={downloadExcel} className='ml-2'>
                                Download
                                <FontAwesomeIcon icon={faDownload} className="ml-2" />
                            </Button>
                        </div>
                    </div>
                    <div className="overflow-x-auto ">
                        <Table columns={AttendanceColumns} data={attendanceData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewAttendanceI;
