
import React, { useState, useCallback, useEffect } from 'react';
import { Task, Language, TaskIconType } from './types';
import Header from './components/Header';
import ProgressCard from './components/ProgressCard';
import TaskList from './components/TaskList';
import WellnessView from './components/WellnessView';
import { FlagUK, FlagIT, FlagES, FlagFR, FlagDE } from './components/icons';
import PomodoroTimer from './components/PomodoroTimer';
import AddTaskModal from './components/AddTaskModal';
import GameModal from './components/GameModal';
import AuthModal from './components/AuthModal';
import { useTranslation } from './contexts/LanguageContext';

const initialTasks: Task[] = [
    { id: 1, name: 'Finish Math homework', icon: 'university', completed: true, color: 'blue' },
    { id: 2, name: 'Read Chapter 5', icon: 'personal_study', completed: true, color: 'indigo' },
    { id: 3, name: 'Outline History essay', icon: 'university', completed: false, color: 'blue' },
    { id: 4, name: 'Go for a run', icon: 'sport', completed: false, color: 'sky' },
    { id: 5, name: 'Review French vocabulary', icon: 'university', completed: false, color: 'blue' },
];

const languages: Language[] = [
    { code: 'en', name: 'English', flag: FlagUK },
    { code: 'it', name: 'Italiano', flag: FlagIT },
    { code: 'es', name: 'Español', flag: FlagES },
    { code: 'fr', name: 'Français', flag: FlagFR },
    { code: 'de', name: 'Deutsch', flag: FlagDE },
];

const TASK_XP = 50;
const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours (1 day)

const calculateProgress = (currentTasks: Task[]) => {
  const completedXp = currentTasks.filter(t => t.completed).length * TASK_XP;
  const totalXp = currentTasks.length * TASK_XP;
  return { current: completedXp, total: totalXp };
};

const getTodayString = () => new Date().toDateString();

function App() {
  const [user, setUser] = useState<{name: string, email: string} | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  const getStorageKey = useCallback((key: string) => {
      if (user) {
          return `uniBoard_${user.email}_${key}`;
      }
      return `uniBoard_${key}`;
  }, [user]);

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [progress, setProgress] = useState(calculateProgress(initialTasks));
  const [isLanguageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [isPomodoroVisible, setPomodoroVisible] = useState(false);
  const [isAddTaskModalOpen, setAddTaskModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'tasks' | 'wellness'>('tasks');
  const [isBreakReminderEnabled, setBreakReminderEnabled] = useState(false);
  const [isGameModalOpen, setGameModalOpen] = useState(false);
  const [streak, setStreak] = useState(0);
  const [lastActiveDate, setLastActiveDate] = useState<string | null>(null);
  const [gamePlayTime, setGamePlayTime] = useState(0);
  const [maxGameTime, setMaxGameTime] = useState(10);
  const [completedRoutines, setCompletedRoutines] = useState<Record<string, boolean>>({});
  const [activityHistory, setActivityHistory] = useState<Record<string, boolean>>({});

  const { setLanguage, t } = useTranslation();

  useEffect(() => {
    const savedUser = localStorage.getItem('uniBoard_user');
    if (savedUser) {
        setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    const savedTasks = localStorage.getItem(getStorageKey('tasks'));
    if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
    } else {
        setTasks(user ? [] : initialTasks); 
    }

    const savedStreak = localStorage.getItem(getStorageKey('streak'));
    const savedLastDate = localStorage.getItem(getStorageKey('lastDate'));
    const savedHistory = localStorage.getItem(getStorageKey('activityHistory'));
    
    if (savedStreak) setStreak(parseInt(savedStreak, 10));
    else setStreak(0);

    if (savedHistory) setActivityHistory(JSON.parse(savedHistory));
    else setActivityHistory({});

    if (savedLastDate) {
        setLastActiveDate(savedLastDate);
        const today = new Date();
        const last = new Date(savedLastDate);
        const diffTime = Math.abs(today.getTime() - last.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        if (diffDays > 2) setStreak(0);
    }

    const savedGameDate = localStorage.getItem(getTodayString());
    const savedGameTime = localStorage.getItem(getStorageKey('gameTime'));
    const savedMaxTime = localStorage.getItem(getStorageKey('maxGameTime'));

    if (savedGameDate === getTodayString()) {
        if (savedGameTime) setGamePlayTime(parseInt(savedGameTime, 10));
        else setGamePlayTime(0);
    } else {
        setGamePlayTime(0);
    }

    if (savedMaxTime) setMaxGameTime(parseInt(savedMaxTime, 10));
    else setMaxGameTime(10);

    const savedRoutines = localStorage.getItem(getStorageKey('routines'));
    if (savedRoutines) setCompletedRoutines(JSON.parse(savedRoutines));
    else setCompletedRoutines({});

  }, [user, getStorageKey]);

  useEffect(() => {
      localStorage.setItem(getStorageKey('tasks'), JSON.stringify(tasks));
      setProgress(calculateProgress(tasks));
  }, [tasks, getStorageKey]);

  useEffect(() => {
      localStorage.setItem(getStorageKey('streak'), streak.toString());
      localStorage.setItem(getStorageKey('activityHistory'), JSON.stringify(activityHistory));
      if (lastActiveDate) localStorage.setItem(getStorageKey('lastDate'), lastActiveDate);
  }, [streak, lastActiveDate, activityHistory, getStorageKey]);

  useEffect(() => {
      localStorage.setItem(getStorageKey('gameTime'), gamePlayTime.toString());
      localStorage.setItem(getStorageKey('gameDate'), getTodayString());
  }, [gamePlayTime, getStorageKey]);

  useEffect(() => {
      localStorage.setItem(getStorageKey('maxGameTime'), maxGameTime.toString());
  }, [maxGameTime, getStorageKey]);

  useEffect(() => {
      localStorage.setItem(getStorageKey('routines'), JSON.stringify(completedRoutines));
  }, [completedRoutines, getStorageKey]);

  const toggleLanguageMenu = useCallback(() => {
    setLanguageMenuOpen(prev => !prev);
  }, []);
  
  const selectLanguage = useCallback((lang: Language) => {
    setLanguage(lang.code);
    setLanguageMenuOpen(false);
  }, [setLanguage]);

  const toggleView = useCallback(() => {
    setCurrentView(prev => prev === 'tasks' ? 'wellness' : 'tasks');
  }, []);

  const updateStreak = () => {
      const today = getTodayString();
      
      // Update activity history for the dots
      setActivityHistory(prev => ({
          ...prev,
          [today]: true
      }));

      if (lastActiveDate === today) return;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      let newStreak = streak;
      if (lastActiveDate === yesterday.toDateString()) {
          newStreak += 1;
      } else if (lastActiveDate !== today) {
          newStreak = 1;
      }
      setStreak(newStreak);
      setLastActiveDate(today);
  };

  const handleAddStreak = () => {
    const newStreak = streak + 10;
    setStreak(newStreak);
    
    // Populate activity history for the last 10 days for visualization
    const newHistory = { ...activityHistory };
    for (let i = 0; i <= 10; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        newHistory[d.toDateString()] = true;
    }
    setActivityHistory(newHistory);
    setLastActiveDate(getTodayString());
  };

  const handleToggleTask = (taskId: number) => {
    const newTasks = tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });
    setTasks(newTasks);
    const task = newTasks.find(t => t.id === taskId);
    if (task?.completed) {
        updateStreak();
    }
  };
  
  const handleOpenAddTaskModal = () => {
    setAddTaskModalOpen(true);
  };

  const handleCreateTask = (newTaskData: { name: string; icon: TaskIconType; color: string }) => {
      const newTask: Task = {
        id: Date.now(),
        name: newTaskData.name,
        icon: newTaskData.icon,
        completed: false,
        color: newTaskData.color,
      };
      setTasks(prev => [...prev, newTask]);
  };

  const handleStartPomodoro = () => {
    setPomodoroVisible(true);
  };

  const handleClosePomodoro = () => {
    setPomodoroVisible(false);
  };

  const handleToggleBreakReminder = useCallback(() => {
    setBreakReminderEnabled(prev => !prev);
  }, []);

  const handleUpdatePlayTime = (secondsToAdd: number) => {
      const newTime = gamePlayTime + secondsToAdd;
      setGamePlayTime(newTime);
  };

  const handleUpdateMaxGameTime = (minutes: number) => {
      setMaxGameTime(minutes);
  };

  const handleToggleRoutine = (id: string) => {
      setCompletedRoutines(prev => ({
          ...prev,
          [id]: !prev[id]
      }));
  };

  const handleLogin = (name: string, email: string) => {
      const newUser = { name, email };
      setUser(newUser);
      localStorage.setItem('uniBoard_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
      setUser(null);
      localStorage.removeItem('uniBoard_user');
  };

  useEffect(() => {
    let interval: number | null = null;
    if (isBreakReminderEnabled) {
      interval = window.setInterval(() => {
        alert(`${t('reminder_alert_title')}\n${t('reminder_alert_msg')}`);
      }, REMINDER_INTERVAL_MS);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBreakReminderEnabled, t]);

  const activeTasks = tasks.filter(task => !task.completed);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-0 md:p-6 font-sans relative">
      <div className="w-full max-w-7xl h-screen md:h-[90vh] bg-gradient-to-b from-[#F4F7FF] to-white md:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        
        <div className="p-4 md:p-6 pb-0">
          <Header 
            isLanguageMenuOpen={isLanguageMenuOpen}
            toggleLanguageMenu={toggleLanguageMenu}
            onOpenAddTaskModal={handleOpenAddTaskModal}
            onStartPomodoro={handleStartPomodoro}
            languages={languages}
            onSelectLanguage={selectLanguage}
            currentView={currentView}
            onToggleView={toggleView}
            onOpenAuth={() => setAuthModalOpen(true)}
            isLoggedIn={!!user}
          />
        </div>

        <main className="flex flex-col md:flex-row flex-grow overflow-hidden p-4 md:p-6 pt-2 gap-4 md:gap-6">
          <aside className="w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col transition-all duration-300">
             <ProgressCard 
                progress={progress} 
                streak={streak} 
                activityHistory={activityHistory}
                onOpenGame={() => setGameModalOpen(true)}
                onAddStreak={handleAddStreak}
             />
          </aside>
          <section className="flex-grow flex flex-col h-full overflow-hidden transition-all duration-300">
             {currentView === 'tasks' ? (
                <TaskList tasks={activeTasks} onToggleTask={handleToggleTask} />
             ) : (
                <WellnessView 
                    isBreakReminderEnabled={isBreakReminderEnabled} 
                    onToggleBreakReminder={handleToggleBreakReminder}
                    completedRoutines={completedRoutines}
                    onToggleRoutine={handleToggleRoutine}
                />
             )}
          </section>
        </main>
      </div>
      
      {isPomodoroVisible && <PomodoroTimer onClose={handleClosePomodoro} />}
      {isAddTaskModalOpen && <AddTaskModal onClose={() => setAddTaskModalOpen(false)} onAddTask={handleCreateTask}/>}
      {isGameModalOpen && (
        <GameModal 
            onClose={() => setGameModalOpen(false)} 
            streak={streak}
            timePlayed={gamePlayTime}
            maxTime={maxGameTime}
            onUpdatePlayTime={handleUpdatePlayTime}
            onUpdateMaxTime={handleUpdateMaxGameTime}
        />
      )}
      {isAuthModalOpen && (
          <AuthModal 
            onClose={() => setAuthModalOpen(false)}
            onLogin={handleLogin}
            onLogout={handleLogout}
            user={user}
          />
      )}
    </div>
  );
}

export default App;
