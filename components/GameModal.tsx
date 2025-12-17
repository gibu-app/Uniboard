
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { CloseIcon, QuestionMarkIcon, UniversityIcon, SportIcon, LeafIcon, MusicIcon, GamepadIcon, PuzzleIcon, LockIcon, HourglassIcon, SettingsIcon, FireIcon, WaterIcon, MoonIcon, BulbIcon, ActivityIcon, GridIcon } from './icons';

interface GameModalProps {
  onClose: () => void;
  streak: number;
  timePlayed: number;
  maxTime: number;
  onUpdatePlayTime: (seconds: number) => void;
  onUpdateMaxTime: (minutes: number) => void;
}

// --- SHARED COMPONENTS ---

const TimeController: React.FC<{ 
    current: number; 
    max: number; 
    onTick: () => void;
}> = ({ current, max, onTick }) => {
    const { t } = useTranslation();
    const remaining = Math.max(0, max * 60 - current);
    const mins = Math.floor(remaining / 60);
    
    useEffect(() => {
        if (remaining <= 0) return;
        const interval = setInterval(onTick, 1000);
        return () => clearInterval(interval);
    }, [remaining, onTick]);

    return (
        <div className="bg-indigo-900 text-white px-3 py-1 rounded-full text-xs font-mono flex items-center">
            <HourglassIcon className="w-3 h-3 mr-1" />
            {mins} {t('min')} left
        </div>
    );
};

// --- GAME 1: MEMORY GAME ---

const MEMORY_ICONS = [UniversityIcon, SportIcon, LeafIcon, MusicIcon, FireIcon, WaterIcon];

const MemoryGame: React.FC<{ onComplete: () => void; difficulty?: number }> = ({ onComplete, difficulty = 1 }) => {
    const { t } = useTranslation();
    const [cards, setCards] = useState<{ id: number; iconId: number; isFlipped: boolean; isMatched: boolean }[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [matches, setMatches] = useState(0);

    // Increase card count based on difficulty (placeholder logic for variation)
    // Level 1: 6 pairs. Level 2+: Could be faster or strict logic, but staying visual for now.

    useEffect(() => {
        const gameCards = [...MEMORY_ICONS, ...MEMORY_ICONS]
            .map((_, index) => ({ iconId: index % MEMORY_ICONS.length, sort: Math.random() }))
            .sort((a, b) => a.sort - b.sort)
            .map((item, index) => ({ id: index, iconId: item.iconId, isFlipped: false, isMatched: false }));
        setCards(gameCards);
    }, []);

    const handleCardClick = (id: number) => {
        if (flippedCards.length === 2 || cards.find(c => c.id === id)?.isFlipped || cards.find(c => c.id === id)?.isMatched) return;

        const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
        setCards(newCards);
        setFlippedCards([...flippedCards, id]);

        if (flippedCards.length === 1) {
            setMoves(moves + 1);
            const firstId = flippedCards[0];
            const firstCard = cards.find(c => c.id === firstId);
            const secondCard = cards.find(c => c.id === id);

            if (firstCard && secondCard && firstCard.iconId === secondCard.iconId) {
                setMatches(matches + 1);
                setCards(prev => prev.map(c => (c.id === firstId || c.id === id) ? { ...c, isMatched: true } : c));
                setFlippedCards([]);
                if (matches + 1 === MEMORY_ICONS.length) {
                    setTimeout(onComplete, 1000);
                }
            } else {
                setTimeout(() => {
                    setCards(prev => prev.map(c => (c.id === firstId || c.id === id) ? { ...c, isFlipped: false } : c));
                    setFlippedCards([]);
                }, 1000);
            }
        }
    };

    return (
        <div className="flex flex-col items-center w-full h-full">
            <div className="flex justify-between w-full mb-4 text-indigo-800 font-bold px-4">
                 <span>{t('moves')}: {moves}</span>
                 <span>{t('matches')}: {matches}/{MEMORY_ICONS.length}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 md:gap-4 w-full max-w-xs mx-auto">
                {cards.map(card => {
                    const Icon = MEMORY_ICONS[card.iconId];
                    return (
                        <button
                            key={card.id}
                            onClick={() => handleCardClick(card.id)}
                            className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-300 transform ${card.isFlipped || card.isMatched ? 'bg-indigo-100 rotate-y-180' : 'bg-indigo-500 hover:bg-indigo-600'}`}
                            disabled={card.isFlipped || card.isMatched}
                        >
                            {(card.isFlipped || card.isMatched) ? <Icon className="w-8 h-8 text-indigo-600" /> : <QuestionMarkIcon className="w-8 h-8 text-white" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

// --- GAME 2: TILE MATCH (Candy Crush Lite) ---

const TILE_ICONS = [LeafIcon, WaterIcon, FireIcon, MoonIcon, BulbIcon];
const GRID_SIZE = 6;

const TileMatchGame: React.FC<{ onComplete: () => void; difficulty?: number }> = ({ onComplete }) => {
    const { t } = useTranslation();
    const [grid, setGrid] = useState<number[][]>([]);
    const [score, setScore] = useState(0);
    const [selected, setSelected] = useState<{r: number, c: number} | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const newGrid = [];
        for (let r = 0; r < GRID_SIZE; r++) {
            const row = [];
            for (let c = 0; c < GRID_SIZE; c++) {
                row.push(Math.floor(Math.random() * TILE_ICONS.length));
            }
            newGrid.push(row);
        }
        setGrid(newGrid);
    }, []);

    const checkMatches = (currentGrid: number[][]) => {
        let matched = false;
        const newGrid = currentGrid.map(row => [...row]);
        const toClear = new Set<string>();

        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE - 2; c++) {
                const val = currentGrid[r][c];
                if (val !== -1 && val === currentGrid[r][c+1] && val === currentGrid[r][c+2]) {
                    toClear.add(`${r},${c}`);
                    toClear.add(`${r},${c+1}`);
                    toClear.add(`${r},${c+2}`);
                    matched = true;
                }
            }
        }
        for (let r = 0; r < GRID_SIZE - 2; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                const val = currentGrid[r][c];
                if (val !== -1 && val === currentGrid[r+1][c] && val === currentGrid[r+2][c]) {
                    toClear.add(`${r},${c}`);
                    toClear.add(`${r+1},${c}`);
                    toClear.add(`${r+2},${c}`);
                    matched = true;
                }
            }
        }

        if (matched) {
            toClear.forEach(key => {
                const [r, c] = key.split(',').map(Number);
                newGrid[r][c] = -1; 
            });
            setScore(prev => prev + toClear.size * 10);
            setTimeout(() => refillGrid(newGrid), 300);
        } else {
            setIsProcessing(false);
        }
        return matched;
    };

    const refillGrid = (currentGrid: number[][]) => {
        const newGrid = currentGrid.map(row => [...row]);
        for (let c = 0; c < GRID_SIZE; c++) {
            let emptySlots = 0;
            for (let r = GRID_SIZE - 1; r >= 0; r--) {
                if (newGrid[r][c] === -1) {
                    emptySlots++;
                } else if (emptySlots > 0) {
                    newGrid[r + emptySlots][c] = newGrid[r][c];
                    newGrid[r][c] = -1;
                }
            }
            for (let r = 0; r < emptySlots; r++) {
                newGrid[r][c] = Math.floor(Math.random() * TILE_ICONS.length);
            }
        }
        setGrid(newGrid);
        setTimeout(() => checkMatches(newGrid), 300);
    };

    const handleTileClick = (r: number, c: number) => {
        if (isProcessing) return;
        if (!selected) {
            setSelected({r, c});
        } else {
            const isAdjacent = Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1;
            if (isAdjacent) {
                setIsProcessing(true);
                const newGrid = grid.map(row => [...row]);
                const temp = newGrid[r][c];
                newGrid[r][c] = newGrid[selected.r][selected.c];
                newGrid[selected.r][selected.c] = temp;
                setGrid(newGrid);
                setSelected(null);
                setTimeout(() => {
                    const hasMatch = checkMatches(newGrid);
                    if (!hasMatch) {
                        const revertGrid = newGrid.map(row => [...row]);
                        revertGrid[selected.r][selected.c] = newGrid[r][c];
                        revertGrid[r][c] = temp;
                        setGrid(revertGrid);
                        setIsProcessing(false);
                    }
                }, 300);
            } else {
                setSelected({r, c});
            }
        }
    };

    return (
        <div className="flex flex-col items-center w-full">
            <div className="mb-4 text-indigo-800 font-bold text-xl">{t('score')}: {score}</div>
            <div className="grid grid-cols-6 gap-1 bg-indigo-100 p-2 rounded-lg">
                {grid.map((row, r) => (
                    row.map((val, c) => {
                        const Icon = val === -1 ? QuestionMarkIcon : TILE_ICONS[val];
                        const isSelected = selected?.r === r && selected?.c === c;
                        return (
                            <button
                                key={`${r}-${c}`}
                                onClick={() => handleTileClick(r, c)}
                                className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center transition-all ${
                                    isSelected ? 'bg-indigo-300 ring-2 ring-indigo-500 scale-105' : 'bg-white hover:bg-indigo-50'
                                } ${val === -1 ? 'opacity-0' : 'opacity-100'}`}
                            >
                                {val !== -1 && <Icon className={`w-6 h-6 ${val === 0 ? 'text-green-500' : val === 1 ? 'text-blue-500' : val === 2 ? 'text-red-500' : val === 3 ? 'text-slate-600' : 'text-yellow-500'}`} />}
                            </button>
                        )
                    })
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-4">{t('tile_desc')}</p>
        </div>
    );
};

// --- GAME 3: SNAKE GAME ---

const SnakeGame: React.FC<{ difficulty?: number }> = ({ difficulty = 1 }) => {
    const { t } = useTranslation();
    const [snake, setSnake] = useState([{x: 10, y: 10}]);
    const [food, setFood] = useState({x: 15, y: 15});
    const [direction, setDirection] = useState({x: 1, y: 0});
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const boardSize = 20;
    // Speed increases with difficulty (Level 1: 150ms, Level 100: very fast)
    const speed = Math.max(50, 200 - (difficulty * 10)); 

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch(e.key) {
                case 'ArrowUp': if(direction.y === 0) setDirection({x: 0, y: -1}); break;
                case 'ArrowDown': if(direction.y === 0) setDirection({x: 0, y: 1}); break;
                case 'ArrowLeft': if(direction.x === 0) setDirection({x: -1, y: 0}); break;
                case 'ArrowRight': if(direction.x === 0) setDirection({x: 1, y: 0}); break;
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [direction]);

    useEffect(() => {
        if (gameOver) return;
        const moveSnake = setInterval(() => {
            setSnake(prev => {
                const newHead = {x: prev[0].x + direction.x, y: prev[0].y + direction.y};
                if (newHead.x < 0 || newHead.x >= boardSize || newHead.y < 0 || newHead.y >= boardSize || prev.some(s => s.x === newHead.x && s.y === newHead.y)) {
                    setGameOver(true);
                    return prev;
                }
                const newSnake = [newHead, ...prev];
                if (newHead.x === food.x && newHead.y === food.y) {
                    setScore(s => s + 1);
                    setFood({
                        x: Math.floor(Math.random() * boardSize),
                        y: Math.floor(Math.random() * boardSize)
                    });
                } else {
                    newSnake.pop();
                }
                return newSnake;
            });
        }, speed);
        return () => clearInterval(moveSnake);
    }, [direction, food, gameOver, speed]);

    return (
        <div className="flex flex-col items-center">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{gameOver ? t('game_over') : `${t('score')}: ${score}`}</h3>
            <div className="bg-gray-800 border-4 border-gray-600 rounded-lg relative" style={{ width: 300, height: 300 }}>
                {snake.map((s, i) => (
                    <div key={i} className="absolute bg-green-500 rounded-sm" style={{ width: '5%', height: '5%', left: `${s.x * 5}%`, top: `${s.y * 5}%` }} />
                ))}
                <div className="absolute bg-red-500 rounded-full animate-pulse" style={{ width: '5%', height: '5%', left: `${food.x * 5}%`, top: `${food.y * 5}%` }} />
                {gameOver && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                         <button onClick={() => { setSnake([{x:10,y:10}]); setGameOver(false); setScore(0); setDirection({x:1,y:0}); }} className="bg-white px-4 py-2 rounded-full font-bold hover:scale-105 transition-transform">
                             {t('play_again')}
                         </button>
                     </div>
                )}
            </div>
            {/* Mobile Controls */}
            <div className="grid grid-cols-3 gap-2 mt-4 md:hidden">
                <div></div>
                <button onClick={() => direction.y === 0 && setDirection({x:0, y:-1})} className="p-3 bg-gray-200 rounded-lg">↑</button>
                <div></div>
                <button onClick={() => direction.x === 0 && setDirection({x:-1, y:0})} className="p-3 bg-gray-200 rounded-lg">←</button>
                <button onClick={() => direction.y === 0 && setDirection({x:0, y:1})} className="p-3 bg-gray-200 rounded-lg">↓</button>
                <button onClick={() => direction.x === 0 && setDirection({x:1, y:0})} className="p-3 bg-gray-200 rounded-lg">→</button>
            </div>
        </div>
    );
};

// --- GAME 4: 2048 ---

const NumbersGame: React.FC<{ difficulty?: number }> = () => {
     const { t } = useTranslation();
     const [grid, setGrid] = useState<number[][]>([[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]);
     const [score, setScore] = useState(0);

     const addNumber = (newGrid: number[][]) => {
         let added = false;
         while(!added) {
             const r = Math.floor(Math.random()*4);
             const c = Math.floor(Math.random()*4);
             if(newGrid[r][c] === 0) {
                 newGrid[r][c] = Math.random() > 0.9 ? 4 : 2;
                 added = true;
             }
             if (newGrid.flat().every(n => n !== 0)) break; // Board full check
         }
         return newGrid;
     };

     const initGame = () => {
         let g = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
         g = addNumber(g);
         g = addNumber(g);
         setGrid(g);
         setScore(0);
     }
     
     useEffect(initGame, []);

     // Simplified logic for brevity (Swipe simulation needed for full 2048)
     const moveLeft = () => {
         let newGrid = grid.map(row => {
             let filtered = row.filter(n => n);
             for(let i=0; i<filtered.length-1; i++) {
                 if(filtered[i] === filtered[i+1]) {
                     filtered[i] *= 2;
                     setScore(s => s + filtered[i]);
                     filtered[i+1] = 0;
                 }
             }
             filtered = filtered.filter(n => n);
             while(filtered.length < 4) filtered.push(0);
             return filtered;
         });
         // If changed, add number
         if (JSON.stringify(newGrid) !== JSON.stringify(grid)) {
             newGrid = addNumber(newGrid);
             setGrid(newGrid);
         }
     }

     return (
         <div className="flex flex-col items-center">
             <div className="flex justify-between w-64 mb-4">
                 <h3 className="text-2xl font-bold text-gray-800">2048</h3>
                 <div className="bg-gray-700 text-white px-3 py-1 rounded">{score}</div>
             </div>
             <div className="bg-gray-400 p-2 rounded-lg">
                 {grid.map((row, r) => (
                     <div key={r} className="flex">
                         {row.map((val, c) => (
                             <div key={c} className={`w-14 h-14 m-1 flex items-center justify-center text-xl font-bold rounded ${val === 0 ? 'bg-gray-300' : 'bg-orange-200 text-orange-800'}`}>
                                 {val > 0 && val}
                             </div>
                         ))}
                     </div>
                 ))}
             </div>
             <button onClick={moveLeft} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-full">
                Move / Next Step (Demo)
             </button>
             <p className="text-xs text-gray-500 mt-2">Use arrow keys (Coming soon)</p>
         </div>
     )
}


// --- MAIN MODAL ---

const GameModal: React.FC<GameModalProps> = ({ onClose, streak, timePlayed, maxTime, onUpdatePlayTime, onUpdateMaxTime }) => {
  const { t } = useTranslation();
  const [activeView, setActiveView] = useState<'menu' | 'memory' | 'tile' | 'snake' | 'numbers' | 'settings'>('menu');
  const [selectedLevelDifficulty, setSelectedLevelDifficulty] = useState(1);

  // Time Limit Check
  const remainingTime = maxTime * 60 - timePlayed;
  const isTimeUp = remainingTime <= 0;

  // --- GENERATE 120 LEVELS ---
  // We reuse the 4 engines but map them to 120 slots with varying metadata (e.g. Difficulty)
  const generateGameList = () => {
      const list = [];
      const coreGames = [
          { id: 'memory', type: 'memory', title: 'memory_game', icon: PuzzleIcon, desc: 'memory_desc' },
          { id: 'tile', type: 'tile', title: 'tile_match_game', icon: GamepadIcon, desc: 'tile_desc' },
          { id: 'snake', type: 'snake', title: 'snake_game', icon: ActivityIcon, desc: 'snake_desc' },
          { id: 'numbers', type: 'numbers', title: 'numbers_game', icon: GridIcon, desc: 'numbers_desc' }
      ];

      for (let i = 0; i < 120; i++) {
          const core = coreGames[i % 4]; // Rotate between the 4 engines
          const levelNum = i + 1;
          const unlockReq = Math.max(1, Math.floor(i / 2)); // Example progression
          
          list.push({
              id: `level_${levelNum}`,
              title: `${t(core.title)} ${Math.ceil(levelNum/4)}`, // Level name
              icon: core.icon,
              desc: `${t('level')} ${levelNum}`,
              view: core.type,
              unlockStreak: unlockReq,
              difficulty: Math.ceil(levelNum / 10) // Difficulty scales every 10 levels
          });
      }
      return list;
  };

  const GAMES = generateGameList();

  if (isTimeUp) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-sm text-center" onClick={e => e.stopPropagation()}>
                <HourglassIcon className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('limit_reached_title')}</h2>
                <p className="text-gray-500 mb-6">{t('limit_reached_msg')}</p>
                <button onClick={onClose} className="px-6 py-2 bg-gray-100 text-gray-700 rounded-full font-medium hover:bg-gray-200">
                    {t('cancel')}
                </button>
            </div>
        </div>
      );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gradient-to-br from-indigo-50 to-white rounded-3xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col relative overflow-hidden" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="p-4 border-b border-indigo-100 flex justify-between items-center bg-white/50 backdrop-blur-sm z-10 flex-shrink-0">
           {activeView === 'menu' ? (
                <div className="flex items-center">
                    <GamepadIcon className="w-6 h-6 text-indigo-600 mr-2" />
                    <h2 className="text-xl font-bold text-indigo-900">{t('games_title')} (120 Levels)</h2>
                </div>
           ) : (
               <button onClick={() => setActiveView('menu')} className="text-indigo-600 font-medium hover:underline text-sm flex items-center">
                   ← {t('back_to_menu')}
               </button>
           )}
           
           <div className="flex items-center space-x-2">
                <TimeController current={timePlayed} max={maxTime} onTick={() => onUpdatePlayTime(1)} />
                <button onClick={() => setActiveView('settings')} className="p-2 text-gray-400 hover:text-indigo-600">
                    <SettingsIcon className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
                    <CloseIcon className="w-6 h-6" />
                </button>
           </div>
        </div>

        {/* Content */}
        <div className="flex-grow p-6 overflow-y-auto custom-scrollbar">
            
            {/* MENU - GRID OF 120 LEVELS */}
            {activeView === 'menu' && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {GAMES.map(game => {
                        const isLocked = streak < game.unlockStreak;
                        return (
                            <button 
                                key={game.id}
                                disabled={isLocked}
                                onClick={() => {
                                    setSelectedLevelDifficulty(game.difficulty);
                                    setActiveView(game.view as any);
                                }}
                                className={`relative p-3 rounded-xl flex items-center text-left transition-all group ${isLocked ? 'bg-gray-50 opacity-60 cursor-not-allowed' : 'bg-white border border-gray-100 shadow-sm hover:shadow-md hover:scale-[1.02] cursor-pointer'}`}
                            >
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 flex-shrink-0 ${isLocked ? 'bg-gray-200 text-gray-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                    <game.icon className="w-6 h-6" />
                                </div>
                                <div className="flex-grow min-w-0">
                                    <h3 className="font-bold text-gray-800 text-sm truncate">{game.title}</h3>
                                    <p className="text-[10px] text-gray-500 truncate">{game.desc}</p>
                                </div>
                                {isLocked && (
                                    <div className="absolute top-2 right-2">
                                        <LockIcon className="w-3 h-3 text-gray-400" />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* SETTINGS */}
            {activeView === 'settings' && (
                <div className="flex flex-col items-center justify-center h-full">
                    <HourglassIcon className="w-12 h-12 text-indigo-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{t('time_limit_title')}</h3>
                    <p className="text-gray-500 mb-6 text-center">{t('time_limit_desc')}</p>
                    
                    <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                        {[5, 10, 15, 30].map(m => (
                            <button
                                key={m}
                                onClick={() => onUpdateMaxTime(m)}
                                className={`py-3 rounded-xl font-bold transition-all ${maxTime === m ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-300' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'}`}
                            >
                                {m} {t('min')}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* GAME ENGINES */}
            <div className="h-full flex items-center justify-center">
                {activeView === 'memory' && <MemoryGame onComplete={() => {}} difficulty={selectedLevelDifficulty} />}
                {activeView === 'tile' && <TileMatchGame onComplete={() => {}} difficulty={selectedLevelDifficulty} />}
                {activeView === 'snake' && <SnakeGame difficulty={selectedLevelDifficulty} />}
                {activeView === 'numbers' && <NumbersGame difficulty={selectedLevelDifficulty} />}
            </div>

        </div>
      </div>
    </div>
  );
};

export default GameModal;
