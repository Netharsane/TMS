import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../custom_datepicker.css";

interface CalenderProps{
    startDate:Date|null;
    setStartDate:(date:Date|null)=>void;
}

const Calender: React.FC <CalenderProps> =({startDate, setStartDate}) =>{
    return(
        <div>
            <div>
                <DatePicker 
                selected={startDate} 
                onChange={(date)=>setStartDate(date)}
                className="border border-gray-300 p-2 w-[287px] lg:w-[220px] rounded-md shadow-sm 
                 dark:bg-slate-800 "
                dateFormat="dd/MM/yyyy" 
                 />
            </div>
        </div>
    );
};
export default Calender; 