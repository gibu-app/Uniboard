import React from 'react';
import { Task, TaskIconType } from '../types';
import { UniversityIcon, ReadingIcon, SportIcon } from './icons';
import { useTranslation } from '../contexts/LanguageContext';

interface TaskItemProps {
  task: Task;
  onToggleTask: (taskId: number) => void;
}

const iconMap: Record<TaskIconType, React.ComponentType<{ className?: string }>> = {
  university: UniversityIcon,
  personal_study: ReadingIcon,
  sport: SportIcon,
};

const colorStyles: Record<string, { bg: string; dot: string }> = {
  blue: { bg: 'bg-blue-100 text-blue-600', dot: 'bg-blue-400' },
  indigo: { bg: 'bg-indigo-100 text-indigo-600', dot: 'bg-indigo-400' },
  sky: { bg: 'bg-sky-100 text-sky-600', dot: 'bg-sky-400' },
  green: { bg: 'bg-green-100 text-green-600', dot: 'bg-green-400' },
  yellow: { bg: 'bg-yellow-100 text-yellow-600', dot: 'bg-yellow-400' },
  pink: { bg: 'bg-pink-100 text-pink-600', dot: 'bg-pink-400' },
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleTask }) => {
  const { t } = useTranslation();
  const IconComponent = iconMap[task.icon];
  const { bg: iconBgColor, dot: dotColor } = colorStyles[task.color] || colorStyles.blue;

  const ariaLabel = task.completed
    ? `${t('mark_task_as_incomplete')} ${task.name}`
    : `${t('mark_task_as_complete')} ${task.name}`;

  return (
    <li className="relative flex items-center space-x-4 p-2">
      <div className="absolute left-[-11px] top-1/2 -translate-y-1/2 z-10">
         <div className={`w-3 h-3 rounded-full ${dotColor}`}></div>
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconBgColor}`}>
        <IconComponent className="w-7 h-7" />
      </div>
      <span className="flex-grow text-gray-700 font-medium">{task.name}</span>
      <button 
        onClick={() => onToggleTask(task.id)} 
        className={`w-6 h-6 rounded-full border-2 transition-colors ${task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 hover:border-indigo-400'}`}
        aria-label={ariaLabel}
      >
        {task.completed && (
          <svg className="w-full h-full text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
    </li>
  );
};

export default TaskItem;