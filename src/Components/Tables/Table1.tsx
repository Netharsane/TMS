// Admin
import React from 'react';

interface BaseColumn {
  label: string;
  field: string;
}

interface CustomCellColumn extends BaseColumn {
  cell: (row: any, index?: number) => JSX.Element;
}

type Column = BaseColumn | CustomCellColumn;

interface Data {
  [key: string]: any;
}

interface TableProps {
  columns: Column[];
  data: Data[];
}

const Table1: React.FC<TableProps> = ({ columns, data }) => {
  // Type guard to check if a column is a CustomCellColumn
  const isCustomCellColumn = (column: Column): column is CustomCellColumn => {
    return 'cell' in column;
  };

  return (
    <div className='w-full overflow-x-auto mt-4 '>
      <table className='min-w-full table-auto border-collapse '>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} className='py-2 px-4 w-auto'>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((column, colIndex) => (
                <td key={colIndex} className='border border-slate-900 dark:border-slate-100 border-2 px-4 py-2 w-auto'>
                  {isCustomCellColumn(column) ? column.cell(row, rowIndex) : row[column.field]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table1;
