//Attendance
import React from 'react';
import Calender from '../Components/Calender';

interface DateRangeFilterProps{
    startDate: Date|null;
    endDate: Date|null;
    onStartDateChange: (date: Date|null) => void;
    onEndDateChange:(date: Date|null) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps>=({
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
}) =>{
    return(
        <div className='mb-4 flex space-x-4'>
            <div>
                <label className='block mb-1'>Start Date</label>
                <Calender 
                    startDate={startDate}
                    setStartDate={onStartDateChange}
                />
            </div>
            <div>
            <label className='block mb-1'>End Date</label>
                <Calender 
                    startDate={endDate}
                    setStartDate={onEndDateChange}
                />
            </div>
        </div>
    );
};

export default DateRangeFilter;