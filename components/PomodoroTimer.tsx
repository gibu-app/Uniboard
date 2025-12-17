import React, { useState, useEffect, useCallback } from 'react';
import { CloseIcon, TimerIcon } from './icons';
import { useTranslation } from '../contexts/LanguageContext';

interface PomodoroTimerProps {
  onClose: () => void;
}

const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ onClose }) => {
  const { t } = useTranslation();
  const [minutes, setMinutes] = useState(WORK_MINUTES);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isWorkTime, setIsWorkTime] = useState(true);

  useEffect(() => {
    let interval: number | null = null;
    if (isActive) {
      interval = window.setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else {
          if (minutes === 0) {
            // Timer ended
            const newIsWorkTime = !isWorkTime;
            setIsWorkTime(newIsWorkTime);
            setMinutes(newIsWorkTime ? WORK_MINUTES : BREAK_MINUTES);
            setSeconds(0);
            setIsActive(false);
            // Optional: play a sound
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds, minutes, isWorkTime]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setIsWorkTime(true);
    setMinutes(WORK_MINUTES);
    setSeconds(0);
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm text-center relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <CloseIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center justify-center mb-4">
          <TimerIcon className="w-8 h-8 text-indigo-500 mr-3" />
          <h2 className="text-2xl font-bold text-gray-800">{t('pomodoro_timer')}</h2>
        </div>
        <div className={`text-6xl font-bold my-6 ${isWorkTime ? 'text-indigo-600' : 'text-teal-500'}`}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        <p className="text-gray-500 mb-6 font-semibold">
          {isWorkTime ? t('time_to_focus') : t('time_for_a_break')}
        </p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={toggleTimer}
            className="bg-indigo-500 text-white font-bold py-3 px-8 rounded-full hover:bg-indigo-600 transition-colors shadow-md w-32"
          >
            {isActive ? t('pause') : t('start')}
          </button>
          <button
            onClick={resetTimer}
            className="bg-gray-200 text-gray-700 font-bold py-3 px-8 rounded-full hover:bg-gray-300 transition-colors w-32"
          >
            {t('reset')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
