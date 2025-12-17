
import React from 'react';
import { BookIcon, PlusIcon, LanguageIcon, TimerIcon, LeafIcon, UserIcon } from './icons';
import LanguageSwitcher from './LanguageSwitcher';
import { Language } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface HeaderProps {
  isLanguageMenuOpen: boolean;
  toggleLanguageMenu: () => void;
  onOpenAddTaskModal: () => void;
  onStartPomodoro: () => void;
  languages: Language[];
  onSelectLanguage: (lang: Language) => void;
  currentView: 'tasks' | 'wellness';
  onToggleView: () => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  isLanguageMenuOpen, 
  toggleLanguageMenu, 
  onOpenAddTaskModal, 
  onStartPomodoro, 
  languages, 
  onSelectLanguage,
  currentView,
  onToggleView,
  onOpenAuth,
  isLoggedIn
}) => {
  const { t } = useTranslation();
  
  return (
    <header className="flex flex-col md:flex-row justify-between items-center w-full px-2 pb-4 gap-4 md:gap-0">
      <div className="flex items-center justify-between w-full md:w-auto">
        <div className="flex items-center space-x-3">
          <BookIcon className="w-7 h-7 text-blue-500" />
          <h1 className="text-2xl font-bold text-indigo-900">{t('app_title')}</h1>
        </div>
        
        {/* Mobile View Toggle */}
        <button 
          onClick={onToggleView}
          className="md:hidden flex items-center px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-medium"
        >
          {currentView === 'tasks' ? (
            <>
              <LeafIcon className="w-4 h-4 mr-2" />
              {t('switch_to_wellness')}
            </>
          ) : (
            <>
              <BookIcon className="w-4 h-4 mr-2" />
              {t('switch_to_tasks')}
            </>
          )}
        </button>
      </div>

      <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
         {/* Desktop View Toggle */}
        <button 
          onClick={onToggleView}
          className="hidden md:flex items-center px-4 py-2 mr-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-indigo-600 rounded-full transition-all shadow-sm text-sm font-medium"
        >
          {currentView === 'tasks' ? (
            <>
              <LeafIcon className="w-4 h-4 mr-2" />
              {t('switch_to_wellness')}
            </>
          ) : (
            <>
              <BookIcon className="w-4 h-4 mr-2" />
              {t('switch_to_tasks')}
            </>
          )}
        </button>

        <button
          onClick={onStartPomodoro}
          className="bg-gray-100/80 hover:bg-gray-200/80 text-gray-600 rounded-full w-10 h-10 flex items-center justify-center shadow-md transition-transform transform hover:scale-110"
          aria-label={t('start_pomodoro_timer')}
        >
          <TimerIcon className="w-5 h-5" />
        </button>
        
        {currentView === 'tasks' && (
          <button 
              onClick={onOpenAddTaskModal}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center shadow-md transition-transform transform hover:scale-110"
              aria-label={t('add_new_task')}
              >
            <PlusIcon className="w-6 h-6" />
          </button>
        )}
        
        <div className="relative">
          <button 
            onClick={toggleLanguageMenu}
            className="bg-gray-100/80 hover:bg-gray-200/80 text-gray-600 rounded-full w-10 h-10 flex items-center justify-center shadow-md transition-transform transform hover:scale-110"
            aria-label="Change language"
            >
            <LanguageIcon className="w-5 h-5" />
          </button>
          {isLanguageMenuOpen && <LanguageSwitcher languages={languages} onSelect={onSelectLanguage} />}
        </div>

        {/* Account / Login Button */}
        <button 
          onClick={onOpenAuth}
          className={`rounded-full w-10 h-10 flex items-center justify-center shadow-md transition-transform transform hover:scale-110 ${isLoggedIn ? 'bg-indigo-500 text-white' : 'bg-gray-100/80 hover:bg-gray-200/80 text-gray-600'}`}
          aria-label={t('account')}
          >
          <UserIcon className="w-5 h-5" />
        </button>

      </div>
    </header>
  );
};

export default Header;
