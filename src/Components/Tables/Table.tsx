// ViewFeedbackI, ViewAttendanceI, Trainings, viewTraining, Attendance, Feedback, Reports, viewUser, CreateTraining, EditTrainings, Progress, ManageProgress
//ManageCompletedTraining, 
import React, { useState, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Card } from 'primereact/card';
import { Tooltip } from 'primereact/tooltip';

interface BaseColumn {
label: string | JSX.Element;
  field: string;
}

interface CustomCellColumn extends BaseColumn {
  cell: (row: any, index?: number) => JSX.Element;
}

type ColumnType = BaseColumn | CustomCellColumn;

interface Data {
  [key: string]: any;
}

interface TableProps {
  columns: ColumnType[];
  data: Data[];
  filteredData?: Data[];
  onSelect?: React.Dispatch<React.SetStateAction<string[]>>;
}

const Table: React.FC<TableProps> = ({ columns, data, filteredData }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [sortField, setSortField] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<1 | -1 | 0>(0);

  const itemsPerPage = 8;
  const dataToDisplay = filteredData || data;

  // Apply sorting to the entire dataset
  const sortedData = useMemo(() => {
    if (sortField && sortOrder !== 0) {
      return [...dataToDisplay].sort((a, b) => {
        const valueA = a[sortField];
        const valueB = b[sortField];
  
        // Check if the values can be converted to numbers and sort as numbers
        const numA = isNaN(valueA) ? valueA : Number(valueA);
        const numB = isNaN(valueB) ? valueB : Number(valueB);
  
        if (numA < numB) return -1 * sortOrder;
        if (numA > numB) return 1 * sortOrder;
        return 0;
      });
    }
    return dataToDisplay;
  }, [dataToDisplay, sortField, sortOrder]);
  

  // Paginated data after sorting
  const currentPageData = sortedData.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

  const isCustomCellColumn = (column: ColumnType): column is CustomCellColumn => {
    return 'cell' in column;
  };

  const onPageChange = (e: any) => {
    setCurrentPage(e.page);
  };

  const onSort = (e: any) => {
    setSortField(e.sortField || undefined);
    setSortOrder(e.sortOrder);
  };

  return (
    <Card className="h-full w-full shadow-lg rounded-md px-6 bg-transparent dark:bg-transparent mt-2">
      <DataTable
        value={currentPageData}
        paginator={false}
        responsiveLayout="scroll"
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={onSort}
        className="dark:bg-slate-800 "
      >
        {columns.map((column, index) => (
          <Column
            key={index}
            field={column.field}
            header={column.label}
            sortable={true}
            body={
              isCustomCellColumn(column)
                ? (rowData, options) => column.cell(rowData, options.rowIndex)
                : (rowData) => rowData[column.field]
            }
            className="dark:bg-slate-900 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-left px-flex py-3 "
            headerClassName="bg-slate-200 dark:bg-slate-950 dark:text-slate-200 border-b border-slate-400 dark:border-slate-500 text-left px-flex py-4"
          />
        ))}
      </DataTable>

      <Paginator
        first={currentPage * itemsPerPage}
        rows={itemsPerPage}
        totalRecords={sortedData.length}
        onPageChange={onPageChange}
        template="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
        className="mt-1 bg-slate-200 dark:bg-slate-950 text-slate-600 dark:text-slate-100 "
      />

      <Tooltip
        target=".p-paginator"
        content="Navigate through the pages to view more data."
        position="top"
        showDelay={200}
        hideDelay={100}
        className="custom-tooltip"
      />
    </Card>
  );
};

export default Table;
