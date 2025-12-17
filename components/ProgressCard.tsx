
import React from 'react';
import { TargetIcon, PlantIcon, FlameIcon, GamepadIcon, LockIcon, PlusIcon } from './icons';
import { useTranslation } from '../contexts/LanguageContext';

interface ProgressCardProps {
  progress: {
    current: number;
    total: number;
  };
  streak: number;
  activityHistory?: Record<string, boolean>;
  onOpenGame: () => void;
  onAddStreak?: () => void;
}

const ProgressCard: React.FC<ProgressCardProps> = ({ progress, streak, activityHistory = {}, onOpenGame, onAddStreak }) => {
  const { t, language } = useTranslation();
  const percentage = progress.total > 0 ? Math.max(0, Math.min(100, (progress.current / progress.total) * 100)) : 0;
  
  // Calculate next unlock
  let nextUnlock = 3;
  if (streak >= 3) nextUnlock = 7;
  if (streak >= 7) nextUnlock = 999; // Max unlocked

  // Days of week logic
  const dayInitials: Record<string, string[]> = {
      it: ['L', 'M', 'M', 'G', 'V', 'S', 'D'],
      en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      es: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
      fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
      de: ['M', 'D', 'M', 'D', 'F', 'S', 'S']
  };

  const initials = dayInitials[language] || dayInitials.en;

  const getWeekData = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday...
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, i) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        const dateStr = date.toDateString();
        return {
            dateStr,
            isToday: dateStr === today.toDateString(),
            isCompleted: !!activityHistory[dateStr],
            initial: initials[i]
        };
    });
  };

  const weekDays = getWeekData();

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-row md:flex-col items-center justify-between md:justify-center h-full md:h-auto gap-4 transition-all duration-300 relative z-0">
      
      {/* Streak Section */}
      <div className="w-full bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-3 border border-orange-100 mb-0 md:mb-4 relative overflow-hidden">
          
          <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                  <div className="p-2 bg-white rounded-full shadow-sm mr-3">
                     <FlameIcon className={`w-5 h-5 ${streak > 0 ? 'text-orange-500 animate-pulse' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex flex-col">
                      <span className="text-xs text-orange-600 font-bold uppercase tracking-wider">{t('daily_streak')}</span>
                      <div className="flex items-center">
                        <span className="text-lg font-black text-gray-800 leading-none mr-2">
                            {streak} <span className="text-sm font-medium text-gray-500">{t('streak_days')}</span>
                        </span>
                        {onAddStreak && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onAddStreak(); }}
                                className="bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-all shadow-sm active:scale-90"
                                title="Debug: +10 Days"
                            >
                                +10
                            </button>
                        )}
                      </div>
                  </div>
              </div>
          </div>

          {/* Weekly Activity Dots (Il pallino dei giorni) */}
          <div className="flex justify-between items-center mb-4 px-1 bg-white/40 py-2 rounded-lg border border-orange-100/50">
              {weekDays.map((day, idx) => (
                  <div key={idx} className="flex flex-col items-center space-y-1">
                      <div className={`w-3.5 h-3.5 rounded-full border transition-all duration-300 ${
                          day.isCompleted 
                          ? 'bg-orange-500 border-orange-600 scale-110 shadow-sm' 
                          : 'bg-white border-gray-300'
                      } ${day.isToday ? 'ring-2 ring-orange-200' : ''}`}>
                      </div>
                      <span className={`text-[9px] font-bold ${day.isToday ? 'text-orange-600' : 'text-gray-400'}`}>
                          {day.initial}
                      </span>
                  </div>
              ))}
          </div>

          {/* Game Hub Button */}
          <button 
            onClick={onOpenGame}
            className="w-full mt-2 py-2 bg-white hover:bg-orange-100 text-orange-700 rounded-lg text-sm font-bold flex items-center justify-center transition-colors shadow-sm border border-orange-200"
          >
             <GamepadIcon className="w-4 h-4 mr-2" />
             {t('game_hub')}
          </button>
          
          {/* Next Unlock Progress */}
          {nextUnlock !== 999 && (
              <div className="mt-3 pt-2 border-t border-orange-200/50">
                   <div className="flex items-center justify-between text-[10px] text-orange-600 font-medium mb-1">
                       <span>{t('next_unlock_in')} {nextUnlock - streak > 0 ? nextUnlock - streak : 0} {t('streak_days')}</span>
                       <LockIcon className="w-3 h-3" />
                   </div>
                   <div className="w-full bg-orange-200 h-1.5 rounded-full overflow-hidden">
                       <div className="bg-orange-500 h-full rounded-full" style={{ width: `${Math.min(100, (streak / nextUnlock) * 100)}%` }}></div>
                   </div>
              </div>
          )}
      </div>

      {/* Stats Section */}
      <div className="hidden md:block flex-grow w-full md:text-center">
        <div className="flex items-center md:justify-center mb-2 md:mb-4">
          <TargetIcon className="w-6 h-6 text-indigo-500 mr-2" />
          <h2 className="font-semibold text-gray-700 text-lg">{t('your_progress')}</h2>
        </div>
        
        <div className="w-full max-w-xs mx-auto">
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-1">
            <span className="font-bold text-indigo-500">XP</span>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
          <p className="text-right text-sm font-medium text-gray-600">
            {progress.current} / {progress.total}
          </p>
        </div>
      </div>

      {/* Plant Section - Enhanced Visibility */}
      <div className="relative bg-gradient-to-b from-sky-50 to-green-50 rounded-2xl p-4 flex-shrink-0 w-28 h-28 sm:w-32 sm:h-32 md:w-full md:h-72 flex flex-col items-center justify-center text-center transition-all duration-300 border border-green-100 overflow-hidden group">
        
        {/* Decorative background circle */}
        <div className="absolute w-20 h-20 md:w-48 md:h-48 bg-white rounded-full opacity-60 blur-xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        
        {/* Plant Icon - Larger Size */}
        <PlantIcon className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 md:w-48 md:h-48 drop-shadow-md transition-transform duration-500 group-hover:scale-110" stage={percentage} />
        
        <div className="hidden md:block relative z-10 mt-4">
            <h3 className="text-sm font-bold text-gray-700">{t('your_focus_plant')}</h3>
            <p className="text-xs text-gray-500 mt-1">{t('keep_growing')}</p>
        </div>
      </div>
      
    </div>
  );
};

export default ProgressCard;
