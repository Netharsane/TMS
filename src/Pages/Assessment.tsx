// Trainings - CreateTraining
import { useNavigate } from "react-router-dom";
import { FilePlus, FolderOpen } from "lucide-react";

const Assessment = () => {
    const navigate = useNavigate();
    
    return (
        <div className="flex justify-center items-center min-h-screen bg-slate-200 dark:bg-slate-800">
            <div className="bg-white dark:bg-slate-900 p-10 rounded-2xl shadow-lg w-96 text-center border-2 border-blue-200">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2">
                    Assessment Panel
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-10 text-lg ">
                    Choose an option below:
                </p>

                <div className="flex flex-col gap-8">
                    <button
                        onClick={() => navigate("/create_assessment")}
                        className="flex items-center justify-center gap-3 text-white bg-CustomYellow mx-10
                        px-3 py-3 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out 
                        transform hover:scale-105 hover:scale-105 hover:border-4 hover:border-amber-500 dark:hover:border-amber-600"
                    >
                        <FilePlus size={18} /> Create Assessment
                    </button>
                    
                    <button
                        onClick={() => navigate("/load_assessment")}
                        className="flex items-center justify-center gap-3 text-white bg-CustomYellow mx-10 mb-6
                        px-3 py-3 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out 
                        transform hover:scale-105 hover:scale-105 hover:border-4 hover:border-amber-500 dark:hover:border-amber-600"
                    >
                        <FolderOpen size={18} /> Load Assessment
                    </button>
                </div>
            </div>  
        </div>
    );
};

export default Assessment;
