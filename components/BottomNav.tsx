import React from 'react';
import { Home, BookOpen, Utensils, BarChart2 } from 'lucide-react';
import { AppMode } from '../types';

interface BottomNavProps {
  activeMode?: AppMode;
  onNavigate?: (mode: AppMode) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeMode = AppMode.HOME, onNavigate }) => {
  
  const handleNav = (mode: AppMode) => {
      if (onNavigate) onNavigate(mode);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex h-20 items-center justify-around border-t border-slate-100 dark:border-slate-800 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-lg pb-2">
      <button 
        onClick={() => handleNav(AppMode.HOME)}
        className={`flex flex-col items-center gap-1 ${activeMode === AppMode.HOME ? 'text-peach-dark' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
      >
        <Home fill={activeMode === AppMode.HOME ? "currentColor" : "none"} className="size-6" />
        <span className="text-[10px] font-bold">Αρχική</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.ROADMAP)}
        className={`flex flex-col items-center gap-1 ${activeMode === AppMode.ROADMAP ? 'text-peach-dark' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
      >
        <BookOpen className="size-6" />
        <span className="text-[10px] font-medium">Μάθηση</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.FOOD)}
        className={`flex flex-col items-center gap-1 ${activeMode === AppMode.FOOD ? 'text-peach-dark' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
      >
        <Utensils className="size-6" />
        <span className="text-[10px] font-medium">Φαγητό</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.PROGRESS)}
        className={`flex flex-col items-center gap-1 ${activeMode === AppMode.PROGRESS ? 'text-peach-dark' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
      >
        <BarChart2 className="size-6" />
        <span className="text-[10px] font-medium">Πρόοδος</span>
      </button>
    </nav>
  );
};