import React, { useState } from 'react';
import { TaskIconType } from '../types';
import { CloseIcon, UniversityIcon, ReadingIcon, SportIcon } from './icons';
import { useTranslation } from '../contexts/LanguageContext';

interface AddTaskModalProps {
  onClose: () => void;
  onAddTask: (task: { name: string; icon: TaskIconType; color: string }) => void;
}

const categories: { 
    id: TaskIconType; 
    icon: React.FC<{className?: string}>;
    colorClass: string;
    borderClass: string;
    bgClass: string;
}[] = [
  { 
      id: 'university', 
      icon: UniversityIcon, 
      colorClass: 'text-blue-600', 
      borderClass: 'border-blue-500', 
      bgClass: 'bg-blue-100' 
  },
  { 
      id: 'personal_study', 
      icon: ReadingIcon, 
      colorClass: 'text-emerald-600', 
      borderClass: 'border-emerald-500', 
      bgClass: 'bg-emerald-100' 
  },
  { 
      id: 'sport', 
      icon: SportIcon, 
      colorClass: 'text-orange-600', 
      borderClass: 'border-orange-500', 
      bgClass: 'bg-orange-100' 
  },
];

const availableColors = ['blue', 'indigo', 'sky', 'green', 'yellow', 'pink'];
const colorSwatches: Record<string, string> = {
  blue: 'bg-blue-400',
  indigo: 'bg-indigo-400',
  sky: 'bg-sky-400',
  green: 'bg-green-400',
  yellow: 'bg-yellow-400',
  pink: 'bg-pink-400',
};


const AddTaskModal: React.FC<AddTaskModalProps> = ({ onClose, onAddTask }) => {
  const { t } = useTranslation();
  const [taskName, setTaskName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<TaskIconType>('university');
  const [selectedColor, setSelectedColor] = useState<string>('blue');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskName.trim()) {
      onAddTask({ name: taskName.trim(), icon: selectedIcon, color: selectedColor });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600" aria-label={t('cancel')}>
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('add_new_task')}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="taskName" className="block text-sm font-medium text-gray-600 mb-2">{t('task_name')}</label>
            <input
              type="text"
              id="taskName"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder={t('e_g_finish_essay')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
          </div>
          <div className="mb-4">
            <h3 className="block text-sm font-medium text-gray-600 mb-2">{t('category')}</h3>
            <div className="grid grid-cols-3 gap-3">
              {categories.map(({ id, icon: Icon, colorClass, borderClass, bgClass }) => {
                const isSelected = selectedIcon === id;
                return (
                    <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedIcon(id)}
                    className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${
                        isSelected 
                        ? `${bgClass} ${borderClass} shadow-sm` 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                    }`}
                    aria-label={t(id)}
                    >
                    <Icon className={`w-8 h-8 mb-1 ${isSelected ? colorClass : 'text-gray-400'}`} />
                    <span className={`text-xs font-medium ${isSelected ? colorClass : 'text-gray-500'}`}>
                        {t(id)}
                    </span>
                    </button>
                );
              })}
            </div>
          </div>
          <div className="mb-6">
            <h3 className="block text-sm font-medium text-gray-600 mb-2">{t('color')}</h3>
            <div className="flex justify-start space-x-2">
              {availableColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-9 h-9 rounded-full border-2 transition-all transform hover:scale-110 flex items-center justify-center ${selectedColor === color ? 'border-gray-400 scale-110 shadow-sm' : 'border-transparent'}`}
                  aria-label={color}
                >
                    <div className={`w-7 h-7 rounded-full ${colorSwatches[color]} ${selectedColor === color ? 'ring-2 ring-white' : ''}`}></div>
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-500 text-white font-bold py-3 px-4 rounded-full hover:bg-indigo-600 transition-colors shadow-md disabled:bg-indigo-300"
            disabled={!taskName.trim()}
          >
            {t('add_task')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;