// TrainerDashboard
import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { getTrainerTrainings } from '../../Services/api';
import LoadingSpinner from '../LoadingSpinner';
import 'primereact/resources/themes/saga-blue/theme.css'; 
import 'primereact/resources/primereact.min.css';          
import 'primeicons/primeicons.css';                         

const MyTrainingsTable: React.FC = () => {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getTrainerTrainings();
        setTrainings(data);
      } catch (err) {
        setError('Failed to fetch trainings');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="bg-slate-100 dark:bg-slate-900 w-full max-w-6xl h-flex p-5 mx-auto rounded-3xl shadow-lg flex flex-col items-center justify-normal border-4 border-gray-300">
      <h6 className="text-center p-5 text-xl md:text-2xl font-bold dark:text-slate-300">
        My Scheduled Trainings
      </h6>

      <div className='bg-slate-100 dark:bg-slate-800 p-2 rounded-lg w-full '>
        <div className="w-full overflow-x-auto mt-4 ">
          <DataTable
            value={trainings}
            paginator
            paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
            rows={8}
            rowsPerPageOptions={[5, 8, 10]}
            responsiveLayout="scroll"
            paginatorClassName="bg-slate-100 dark:bg-slate-800 text-center dark:text-slate-200 py-3"
          >
            <Column 
              field="CreateDate" 
              header="Date"
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"             
              sortable  
              className="text-slate-900 text-center dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600" 
            />
            <Column 
              field="TrainingName" 
              header="Training Name" 
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600" 
            />
            <Column 
              field="TrainingType" 
              header="Type"
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600" 
            />
            <Column 
              field="Format" 
              header="Mode"
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600" 
            />
            <Column 
              field="StartDate" 
              header="Start Date"
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600 text-center" 
            />
            <Column 
              field="EndDate" 
              header="End Date" 
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600 text-center" 
            />
            <Column 
              field="Status" 
              header="Status" 
              headerClassName="bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100 text-center"            
              sortable  
              className="text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-400 dark:border-slate-600 text-center" 
            />
          </DataTable>

          <style>
            {`
              .p-paginator .p-paginator-pages .p-paginator-page,
              .p-paginator .p-paginator-first,
              .p-paginator .p-paginator-prev,
              .p-paginator .p-paginator-next,
              .p-paginator .p-paginator-last {
                transition: background-color 0.2s, color 0.2s;
              }

              /* Hover effect on pagination links */
              .p-paginator .p-paginator-page:hover,
              .p-paginator .p-paginator-first:hover,
              .p-paginator .p-paginator-prev:hover,
              .p-paginator .p-paginator-next:hover,
              .p-paginator .p-paginator-last:hover {
                background-color: #475569;
                color: #ffffff;
              }

              /* Styling for the current page */
              .p-paginator .p-paginator-page.p-highlight {
                background-color: #94a3b8;
                color: #ffffff;
                font-weight: bold;
                border-radius: 4px;
                border: 1px solid #ffffff;
                padding: 5px 10px;
              }

              /* Hover effect for the current page */
              .p-paginator .p-paginator-page.p-highlight:hover {
                background-color: #334155;
              }
            `}
          </style>
        </div>
      </div>
    </div>
  );
};

export default MyTrainingsTable;
