import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TileData, GameState } from '../types';
import { generateLevel } from '../logic';
import { ChevronRight, RefreshCw, AlertTriangle, Target, Brain, MousePointer2, CheckCircle2 } from 'lucide-react';

export const Game = () => {
  const [game, setGame] = useState<GameState>({
    level: 1,
    gridSize: 3,
    tiles: [],
    status: 'idle',
    trapCount: 0,
    moves: 0,
  });

  const startLevel = useCallback((level: number) => {
    const { tiles, size, trapCount } = generateLevel(level);
    setGame({
      level,
      gridSize: size,
      tiles,
      status: 'playing',
      trapCount,
      moves: 0,
    });
  }, []);

  useEffect(() => {
    startLevel(1);
  }, [startLevel]);

  const handleReveal = (id: string) => {
    if (game.status !== 'playing') return;

    const tile = game.tiles.find(t => t.id === id);
    if (!tile || tile.isRevealed || tile.isFlagged) return;

    if (tile.type === 'trap') {
      setGame(prev => ({
        ...prev,
        status: 'lost',
        tiles: prev.tiles.map(t => ({ 
          ...t, 
          isRevealed: true,
          isCorrect: t.type === 'trap'
        }))
      }));
      return;
    }

    const nextTiles = game.tiles.map(t => 
      t.id === id ? { ...t, isRevealed: true } : t
    );

    const revealedSafeCount = nextTiles.filter(t => t.isRevealed && t.type === 'safe').length;
    const totalSafeCount = nextTiles.filter(t => t.type === 'safe').length;

    if (totalSafeCount > 0 && revealedSafeCount === totalSafeCount) {
      setGame(prev => ({ ...prev, tiles: nextTiles, status: 'won', moves: prev.moves + 1 }));
    } else {
      setGame(prev => ({ ...prev, tiles: nextTiles, moves: prev.moves + 1 }));
    }
  };

  const handleFlag = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (game.status !== 'playing') return;

    setGame(prev => ({
      ...prev,
      tiles: prev.tiles.map(t => 
        t.id === id ? { ...t, isFlagged: !t.isFlagged } : t
      )
    }));
  };

  const nextLevel = () => {
    startLevel(game.level + 1);
  };

  const revealedCount = game.tiles.filter(t => t.isRevealed).length;
  const totalTiles = game.gridSize * game.gridSize;
  const progress = totalTiles > 0 ? Math.round((revealedCount / totalTiles) * 100) : 0;

  return (
    <div className="w-full h-full flex flex-col bg-[#0A0A0B] text-[#E0E0E6] scanlines relative overflow-hidden font-sans">
      {/* Header Section */}
      <header className="flex justify-between items-center px-10 py-8 border-b border-[#1F1F23] flex-shrink-0">
        <div className="flex flex-col">
          <h1 className="text-[10px] tracking-[0.4em] uppercase font-bold text-[#6E6E77] mb-1">System Protocol</h1>
          <div className="text-2xl font-light tracking-tighter">
            TRUTH <span className="text-[#6E6E77]">/</span> TRAP <span className="text-[#10B981] font-medium tracking-normal ml-2 italic">GRID</span>
          </div>
        </div>
        
        <div className="flex gap-12 items-center">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-[#6E6E77]">Neural Sync</span>
            <span className="text-sm font-mono text-[#10B981]">STABLE</span>
          </div>
          <div className="flex flex-col items-end border-l border-[#1F1F23] pl-6 ml-6">
            <span className="text-[10px] uppercase tracking-widest text-[#6E6E77]">Sector</span>
            <span className="text-lg font-light">{String(game.level).padStart(2, '0')}-G</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div 
                key={i}
                className={`w-2 h-2 rounded-full transition-colors duration-500 ${i <= (game.level % 4) ? 'bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-[#2D2D33]'}`}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex px-10 py-10 gap-10 overflow-hidden">
        {/* Sidebar Info */}
        <div className="w-64 flex flex-col gap-8 flex-shrink-0 h-full">
          <section>
            <h2 className="text-[10px] uppercase tracking-widest text-[#6E6E77] mb-4">Objective</h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Identify <span className="text-white">Safe Nodes</span> using logical deduction. Statements may be <span className="text-[#E11D48]">Trap Filters</span> designed to deceive.
            </p>
          </section>

          <section className="bg-[#141417] border border-[#1F1F23] p-5 rounded-lg flex-1 overflow-y-auto">
            <h2 className="text-[10px] uppercase tracking-widest text-[#6E6E77] mb-4 flex items-center gap-2">
              <Brain size={12} />
              Deduction Log
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] mt-1.5"></div>
                <p className="text-[12px] text-[#71717A] italic leading-tight">Safe tiles provide legitimate data parameters.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#E11D48] mt-1.5"></div>
                <p className="text-[12px] text-[#71717A] italic leading-tight">Trap nodes prioritize disinformation loops.</p>
              </div>
              {game.moves > 5 && (
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5"></div>
                  <p className="text-[12px] text-[#71717A] italic leading-tight">Analyzing row patterns for anomaly detection.</p>
                </div>
              )}
            </div>
          </section>

          <div className="mt-auto">
            <button 
              onClick={() => startLevel(game.level)}
              className="w-full py-4 bg-white text-black text-[10px] font-bold uppercase tracking-widest rounded transition-all hover:bg-[#10B981] flex items-center justify-center gap-2 active:scale-95"
            >
              <RefreshCw size={14} />
              Re-initialize Scan
            </button>
          </div>
        </div>

        {/* The Grid Area */}
        <div className="flex-1 flex flex-col justify-center items-center">
          <div 
            className="grid gap-3 h-full max-h-[600px] w-full max-w-[600px]"
            style={{ 
              gridTemplateColumns: `repeat(${game.gridSize}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${game.gridSize}, minmax(0, 1fr))`,
            }}
          >
            <AnimatePresence mode="popLayout">
              {game.tiles.map((tile, idx) => (
                <Tile 
                  key={tile.id} 
                  tile={tile} 
                  onReveal={() => handleReveal(tile.id)}
                  onFlag={(e) => handleFlag(e, tile.id)}
                  index={idx}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Interaction Bar */}
      <footer className="h-20 border-t border-[#1F1F23] px-10 flex items-center justify-between flex-shrink-0">
        <div className="flex gap-6">
          <div className="flex items-center gap-3 bg-[#141417] px-4 py-2 rounded border border-[#1F1F23]">
            <div className="w-3 h-3 rounded-full border border-[#10B981] flex items-center justify-center">
              <div className="w-1 h-1 bg-[#10B981] rounded-full"></div>
            </div>
            <span className="text-[10px] uppercase tracking-widest font-medium text-[#A1A1AA]">Reveal Node (L-Click)</span>
          </div>
          <div className="flex items-center gap-3 bg-[#141417] px-4 py-2 rounded border border-[#1F1F23]">
            <div className="w-3 h-3 border border-[#E11D48] flex items-center justify-center relative">
              <div className="w-1.5 h-[1px] bg-[#E11D48] rotate-45 absolute"></div>
              <div className="w-1.5 h-[1px] bg-[#E11D48] -rotate-45 absolute"></div>
            </div>
            <span className="text-[10px] uppercase tracking-widest font-medium text-[#71717A]">Flag Trap (R-Click)</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-[10px] text-[#4B4B52] uppercase tracking-[0.2em]">Deduction Index</div>
            <div className="text-xl font-mono text-[#D4D4D8]">{progress}%</div>
          </div>
          <div className="w-32 h-1 bg-[#1F1F23] relative rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="absolute left-0 top-0 h-full bg-[#10B981]" 
            />
          </div>
        </div>
      </footer>

      {/* Overlays */}
      <AnimatePresence>
        {game.status === 'won' && (
          <Overlay 
            title="Deduction Complete" 
            icon={<CheckCircle2 className="text-[#10B981]" size={48} />}
            message="Grid integrity verified. All safe nodes identified."
            actionText="Advance Protocol"
            onAction={nextLevel}
          />
        )}
        {game.status === 'lost' && (
          <Overlay 
            title="Trap Compromise" 
            icon={<AlertTriangle className="text-[#E11D48]" size={48} />}
            message="Biological signature detected by counter-intel filter."
            actionText="Retry Sequence"
            onAction={() => startLevel(game.level)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const Tile = ({ tile, onReveal, onFlag, index }: { tile: TileData, onReveal: () => void, onFlag: (e: React.MouseEvent) => void, index: number }) => {
  return (
    <motion.button
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: index * 0.01 }}
      layout
      onClick={onReveal}
      onContextMenu={onFlag}
      className={`
        relative h-full w-full rounded flex flex-col justify-between p-3 sm:p-4
        transition-all duration-300 transform overflow-hidden group
        ${tile.isRevealed 
          ? tile.type === 'trap' 
            ? 'tile-revealed-trap border-2 border-[#E11D48]/50 shadow-[0_0_15px_rgba(225,29,72,0.2)]' 
            : 'tile-revealed-safe border border-[#10B981]/30 bg-[#141417]' 
          : 'bg-[#141417] border border-[#1F1F23] hover:border-white/20'
        }
        ${tile.isFlagged && !tile.isRevealed ? 'border-[#E11D48]/60 bg-[#1A1A1E]' : ''}
      `}
    >
      <div className="w-full flex justify-between items-start mb-1">
        <span className={`text-[9px] font-mono transition-colors duration-300 ${tile.isRevealed && tile.type === 'safe' ? 'text-[#10B981]' : 'text-[#4B4B52]'}`}>
          {tile.x},{tile.y} {tile.isRevealed && tile.type === 'safe' && '(REVEALED)'}
        </span>
        {tile.isFlagged && !tile.isRevealed && <div className="text-[8px] text-[#E11D48] font-bold tracking-tighter">LOCKED</div>}
      </div>

      <div className="flex-1 flex items-center justify-center text-center">
        {!tile.isRevealed ? (
          <p className="text-[11px] text-[#A1A1AA] leading-snug group-hover:text-white transition-colors">
            {tile.isFlagged ? (
              <span className="text-[#E11D48] uppercase tracking-widest font-bold">Trap Filter</span>
            ) : (
              `"${tile.clue}"`
            )}
          </p>
        ) : (
          <div className="flex flex-col items-center">
            {tile.type === 'trap' ? (
              <>
                <div className="text-[#E11D48] text-xs font-bold tracking-widest uppercase mb-1">TRAP NODULE</div>
                <div className="w-10 h-[1px] bg-[#E11D48]/30"></div>
              </>
            ) : (
              <p className="text-[11px] text-white font-medium leading-snug italic">
                "{tile.clue}"
              </p>
            )}
          </div>
        )}
      </div>

      {tile.isRevealed && tile.type === 'safe' && (
        <div className="w-full mt-2">
          <div className="text-[10px] text-[#10B981] font-mono tracking-tighter opacity-80">[ NODE SECURED ]</div>
        </div>
      )}
    </motion.button>
  );
};

const Overlay = ({ title, icon, message, actionText, onAction }: any) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm"
  >
    <motion.div 
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="max-w-md w-full bg-[#141417] border border-[#1F1F23] p-10 rounded-lg text-center flex flex-col items-center shadow-2xl"
    >
      <div className="mb-8">{icon}</div>
      <h2 className="text-3xl font-light mb-3 tracking-tight">{title}</h2>
      <p className="text-[#A1A1AA] mb-10 text-sm leading-relaxed max-w-[280px]">{message}</p>
      
      <button 
        onClick={onAction}
        className="w-full bg-white text-black text-xs font-bold uppercase tracking-widest py-5 rounded transition-all hover:bg-[#10B981] flex items-center justify-center gap-3 active:scale-95"
      >
        {actionText}
        <ChevronRight size={14} />
      </button>
    </motion.div>
  </motion.div>
);
