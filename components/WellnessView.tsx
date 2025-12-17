
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { quotes } from '../lib/quotes';
import { 
  PlayIcon, 
  PauseIcon, 
  LeafIcon, 
  WindIcon, 
  MusicIcon, 
  WaterIcon, 
  BirdIcon, 
  BellIcon,
  FireIcon,
  MoonIcon,
  TimerIcon,
  BulbIcon
} from './icons';

interface WellnessViewProps {
  isBreakReminderEnabled: boolean;
  onToggleBreakReminder: () => void;
  completedRoutines: Record<string, boolean>;
  onToggleRoutine: (id: string) => void;
}

const audioSources: Record<string, string> = {
  'med_morning': 'https://ia800305.us.archive.org/31/items/GymnopedieNo1/GymnopedieNo1.mp3', 
  // Link trasformato per il download diretto da Google Drive
  'med_stress': 'https://docs.google.com/uc?export=download&id=1Nd_XzcMj7Rajp4OIwryPH-G2umyVlPlr', 
  'med_sleep': 'https://ia601402.us.archive.org/16/items/calming-music/Calming%20Music.mp3',  
  'rain': 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg',
  'forest': 'https://actions.google.com/sounds/v1/ambiences/forest_morning.ogg',
  'ocean': 'https://actions.google.com/sounds/v1/water/waves_crashing_on_rocks_1.ogg',
  'white_noise': 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg', 
  'fire': 'https://actions.google.com/sounds/v1/ambiences/fire.ogg',
  'night': 'https://actions.google.com/sounds/v1/weather/crickets_heavy.ogg',
};

const WellnessView: React.FC<WellnessViewProps> = ({ isBreakReminderEnabled, onToggleBreakReminder, completedRoutines, onToggleRoutine }) => {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<'meditation' | 'sounds' | 'routines' | 'motivational'>('meditation');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentQuotes = quotes[language] || quotes['en'];
  
  useEffect(() => {
    if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.loop = true;
        audioRef.current.volume = 0.6;
        audioRef.current.crossOrigin = "anonymous";
        
        audioRef.current.onwaiting = () => setIsLoading(true);
        audioRef.current.oncanplay = () => setIsLoading(false);
        audioRef.current.onplaying = () => setIsLoading(false);
        
        audioRef.current.onerror = () => {
             setIsLoading(false);
             setPlayingAudioId(null);
        };
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };
  }, []);

  useEffect(() => {
      setCurrentQuoteIndex(Math.floor(Math.random() * currentQuotes.length));
  }, [currentQuotes.length, language]); 
  
  const handleNextQuote = () => {
      let newIndex;
      do {
        newIndex = Math.floor(Math.random() * currentQuotes.length);
      } while (newIndex === currentQuoteIndex && currentQuotes.length > 1);
      setCurrentQuoteIndex(newIndex);
  };

  const toggleAudio = async (id: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    const isSameTrack = playingAudioId === id;
    try {
        audio.pause();
    } catch (e) { }

    if (isSameTrack) {
      setPlayingAudioId(null);
      setIsLoading(false);
      return;
    }

    const url = audioSources[id];
    if (url) {
      try {
        setIsLoading(true);
        setPlayingAudioId(id);
        audio.src = url;
        audio.load();
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            await playPromise;
        }
      } catch (error: any) {
        setIsLoading(false);
        setPlayingAudioId(null);
      }
    }
  };

  const meditations = [
    { id: 'med_morning', title: 'med_morning_focus', duration: '5 min', color: 'bg-orange-50 text-orange-700 border-orange-100' },
    { id: 'med_stress', title: 'med_stress_relief', duration: '10 min', color: 'bg-teal-50 text-teal-700 border-teal-100' },
    { id: 'med_sleep', title: 'med_sleep_prep', duration: '15 min', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
  ];

  const sounds = [
    { id: 'rain', title: 'sound_rain', icon: WaterIcon, color: 'bg-blue-50' },
    { id: 'forest', title: 'sound_forest', icon: LeafIcon, color: 'bg-green-50' },
    { id: 'ocean', title: 'sound_ocean', icon: WaterIcon, color: 'bg-cyan-50' },
    { id: 'white_noise', title: 'sound_white_noise', icon: WindIcon, color: 'bg-gray-50' },
    { id: 'fire', title: 'Fire', icon: FireIcon, color: 'bg-red-50' },
    { id: 'night', title: 'Night', icon: MoonIcon, color: 'bg-slate-100' },
  ];

  const routines = [
    { id: 'r_break', title: 'routine_break', icon: TimerIcon },
    { id: 'r_breathe', title: 'routine_breathe', icon: WindIcon },
    { id: 'r_stretch', title: 'routine_stretch', icon: LeafIcon },
    { id: 'r_water', title: 'routine_water', icon: WaterIcon },
    { id: 'r_eyes', title: 'routine_eyes', icon: BirdIcon },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm h-full flex flex-col overflow-hidden relative no-scrollbar">
      <div className="flex flex-col space-y-4 mb-4 z-10 relative flex-shrink-0">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <LeafIcon className="w-6 h-6 mr-2 text-green-500" />
          {t('wellness_title')}
        </h2>
        
        <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
          {(['meditation', 'sounds', 'routines', 'motivational'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap flex items-center ${
                activeTab === tab 
                  ? 'bg-indigo-500 text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t(tab)}
            </button>
          ))}
        </div>
      </div>

      {playingAudioId && activeTab !== 'routines' && activeTab !== 'motivational' && (
         <div className="w-full h-32 md:h-40 flex-shrink-0 bg-gradient-to-br from-indigo-50 to-teal-50 rounded-2xl mb-4 flex flex-col items-center justify-center relative overflow-hidden border border-indigo-100 transition-all duration-500 shadow-inner">
             <div className="absolute inset-0 opacity-30 pointer-events-none">
                 <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(99,102,241,0.3)_0%,transparent_70%)] animate-[spin_20s_linear_infinite]"></div>
             </div>
             <div className="relative z-10 group">
                 <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white flex items-center justify-center shadow-lg border border-indigo-200 animate-[pulse_4s_ease-in-out_infinite]">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                          {isLoading ? (
                            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <MusicIcon className="w-6 h-6 md:w-8 md:h-8 text-indigo-500" />
                          )}
                      </div>
                 </div>
             </div>
             <div className="mt-2 md:mt-3 z-10 text-center pointer-events-none">
                 <p className="text-indigo-800/80 font-bold text-sm md:text-base tracking-[0.2em] uppercase animate-pulse">
                   {isLoading ? 'Loading...' : 'Breathe'}
                 </p>
             </div>
         </div>
      )}

      <div className="flex-grow overflow-y-auto pr-2 no-scrollbar z-10 relative min-h-0">
        {activeTab === 'meditation' && (
          <div className="space-y-4 pb-4">
            <p className="text-gray-500 text-sm mb-2">{t('guided_meditation_intro')}</p>
            <div className="grid grid-cols-1 gap-3">
              {meditations.map((item) => (
                <div 
                  key={item.id} 
                  className={`${item.color} p-4 rounded-xl flex items-center justify-between transition-all hover:shadow-md cursor-pointer border hover:border-indigo-300 relative group`}
                  onClick={() => toggleAudio(item.id)}
                >
                  <div className="flex-grow flex items-center">
                      <div className="mr-3">
                        <h3 className="font-semibold text-lg">{t(item.title)}</h3>
                        <span className="text-sm opacity-80">{item.duration}</span>
                      </div>
                  </div>
                  <button className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow flex-shrink-0">
                    {playingAudioId === item.id && !isLoading ? (
                      <PauseIcon className="w-5 h-5 text-gray-700" />
                    ) : isLoading && playingAudioId === item.id ? (
                        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <PlayIcon className="w-5 h-5 text-gray-700 ml-1" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sounds' && (
          <div className="space-y-4 pb-4">
            <p className="text-gray-500 text-sm mb-2">{t('sounds_intro')}</p>
            <div className="grid grid-cols-2 gap-3">
              {sounds.map((sound) => {
                  const isPlaying = playingAudioId === sound.id;
                  const isThisLoading = isLoading && isPlaying;
                  return (
                    <button
                        key={sound.id}
                        onClick={() => toggleAudio(sound.id)}
                        className={`w-full p-4 rounded-xl flex flex-col items-center justify-center text-center transition-all border-2 ${
                            isPlaying 
                            ? 'bg-indigo-50 border-indigo-300 shadow-inner' 
                            : `${sound.color} border-transparent hover:border-indigo-100 hover:shadow-sm`
                        }`}
                    >
                        {isThisLoading ? (
                        <div className="w-8 h-8 mb-2 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                        <sound.icon className={`w-8 h-8 mb-2 ${isPlaying ? 'text-indigo-600' : 'text-gray-600'}`} />
                        )}
                        <span className={`text-sm font-medium ${isPlaying ? 'text-indigo-700' : 'text-gray-700'}`}>
                        {sound.title === 'Fire' ? 'Fire' : sound.title === 'Night' ? 'Night' : t(sound.title)}
                        </span>
                    </button>
                  );
              })}
            </div>
          </div>
        )}

        {activeTab === 'routines' && (
          <div className="space-y-6 pb-4">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                    <div className="flex items-center text-indigo-800 font-semibold mb-1">
                        <BellIcon className="w-5 h-5 mr-2" />
                        {t('break_reminder')}
                    </div>
                    <p className="text-xs text-indigo-600 max-w-[200px]">{t('break_reminder_desc')}</p>
                </div>
                <button 
                    onClick={onToggleBreakReminder}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isBreakReminderEnabled ? 'bg-indigo-600' : 'bg-gray-200'}`}
                >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition transition-transform ${isBreakReminderEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
            </div>
            <div className="h-px bg-gray-100 w-full"></div>
            <div>
                <p className="text-gray-500 text-sm mb-4">{t('routines_intro')}</p>
                <div className="space-y-2">
                {routines.map((routine) => {
                    const isDone = !!completedRoutines[routine.id];
                    return (
                        <div 
                            key={routine.id}
                            onClick={() => onToggleRoutine(routine.id)}
                            className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-100 transition-colors"
                        >
                            <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center flex-shrink-0 transition-colors ${isDone ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300'}`}>
                                {isDone && (
                                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                            <routine.icon className={`w-5 h-5 mr-3 ${isDone ? 'text-indigo-500' : 'text-gray-400'}`} />
                            <span className={`text-sm ${isDone ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                {t(routine.title)}
                            </span>
                        </div>
                    );
                })}
                </div>
            </div>
          </div>
        )}

        {activeTab === 'motivational' && (
             <div className="flex flex-col h-full items-center justify-center pb-8 pt-4">
                 <p className="text-gray-500 text-sm mb-6 self-start">{t('motivational_intro')}</p>
                 <div className="w-full bg-gradient-to-br from-indigo-50 to-white p-8 rounded-3xl border border-indigo-100 relative shadow-sm flex flex-col items-center text-center">
                    <BulbIcon className="w-10 h-10 text-indigo-400 mb-4" />
                    <p className="text-xl md:text-2xl font-serif text-gray-800 italic leading-relaxed mb-6">
                        "{currentQuotes[currentQuoteIndex]}"
                    </p>
                    <div className="w-16 h-1 bg-indigo-200 rounded-full mb-6"></div>
                    <button 
                        onClick={handleNextQuote}
                        className="px-6 py-2.5 bg-white border border-indigo-200 text-indigo-600 rounded-full font-semibold text-sm hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-sm active:scale-95 flex items-center"
                    >
                        {t('next_quote')}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                 </div>
             </div>
        )}
      </div>
    </div>
  );
};

export default WellnessView;
