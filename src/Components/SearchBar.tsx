// Trainings, Feedback, viewFeedback, Reports, viewUser, CreateTraining, LoadAssessment, EditTrainings, Progress, ChangeLoadAssessment, Milestones
//AddMilestones
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { FaSearch, FaTimes } from 'react-icons/fa';

interface SearchBarProps {
  onSearch: (query: string) => void;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, className }) => {
  const [query, setQuery] = useState<string>('');

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(query.trim().toLowerCase()); // Case-insensitive search
  };

  const clearSearch = () => {
    setQuery('');
    onSearch(''); // Trigger search with an empty query to reset results
  };

  return (
    <div className={`flex ${className}`}>
      <form onSubmit={handleSearch} className="w-full max-w-xs">
        <div className="flex items-center rounded-full border border-CustomYellow px-2 lg:px-3 w-full h-10">
          <input
            className="bg-transparent border-none w-full text-gray-700 dark:text-gray-200 px-2 leading-tight focus:outline-none"
            type="text"
            placeholder="Search..."
            aria-label="Search"
            value={query}
            onChange={handleInputChange}
          />
          {query && (
            <FaTimes
              className="text-CustomYellow cursor-pointer mx-2"
              onClick={clearSearch}
              aria-label="Clear search"
            />
          )}
          <button type="submit" className="focus:outline-none">
            <FaSearch className="text-CustomYellow cursor-pointer mx-2" aria-label="Search" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchBar;
