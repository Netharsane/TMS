//DefaultLayout(profile)
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface CardItem {
  label: string;
  path: string;
  icon?: JSX.Element;
}

interface CardProps {
  title: string;
  items: CardItem[];
  size?: 'small' | 'medium' | 'large';
  className?: string;
  customStyles?: string;
  onItemClick?: () => void;
}

const Card: React.FC<CardProps> = ({ title, items, size = 'medium', className, customStyles, onItemClick }) => {
  const navigate = useNavigate();

  const sizeClasses = {
    small: 'w-40 lg:w-48',
    medium: 'w-48 lg:w-64',
    large: 'w-64 lg:w-80',
  };

  return (
    <div
      className={`fixed top-16 right-4 lg:right-11 z-40 rounded-xl bg-white shadow-md dark:bg-slate-700 ${sizeClasses[size]} ${className} ${customStyles} animate-fadeIn`}
    >
      <div className={`... ${sizeClasses[size]} ${className} ${customStyles}`}>
  <div className="px-5 py-2 border-b border-slate-300 dark:border-slate-400 font-semibold">
    <div className="pb-2 pt-3">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
    </div>
  </div>
  <ul className="p-2 ">
    {items.map((item, idx) => (
      <li
        key={idx}
        className="cursor-pointer pt-3 hover:bg-slate-100 dark:hover:bg-slate-600 px-4 py-2 rounded transition duration-200 font-semibold text-slate-700 dark:text-slate-200 hover:text-CustomYellow dark:hover:text-CustomYellow cursor-pointer transition-transform duration-200 ease-in-out hover:scale-105"
        onClick={() => {
          navigate(item.path);
          onItemClick?.();
        }}
      >
        {item.label}
      </li>
    ))}
  </ul>
</div>
    </div>
  );
};

export default Card;
