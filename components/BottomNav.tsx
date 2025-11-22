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

  const navItemClass = (mode: AppMode) => `
    group flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ease-out active:scale-90
    ${activeMode === mode ? 'text-peach-dark' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}
  `;

  const iconClass = (mode: AppMode) => `
    transition-transform duration-300 ease-out
    ${activeMode === mode ? '-translate-y-1' : 'group-hover:-translate-y-0.5'}
  `;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex h-20 items-center justify-around border-t border-slate-100 dark:border-slate-800 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-lg pb-2 px-2">
      <button 
        onClick={() => handleNav(AppMode.HOME)}
        className={navItemClass(AppMode.HOME)}
      >
        <div className={iconClass(AppMode.HOME)}>
           <Home fill={activeMode === AppMode.HOME ? "currentColor" : "none"} className="size-6" />
        </div>
        <span className="text-[10px] font-bold transition-opacity">Αρχική</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.ROADMAP)}
        className={navItemClass(AppMode.ROADMAP)}
      >
        <div className={iconClass(AppMode.ROADMAP)}>
           <BookOpen className="size-6" />
        </div>
        <span className="text-[10px] font-medium transition-opacity">Μάθηση</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.FOOD)}
        className={navItemClass(AppMode.FOOD)}
      >
        <div className={iconClass(AppMode.FOOD)}>
           <Utensils className="size-6" />
        </div>
        <span className="text-[10px] font-medium transition-opacity">Φαγητό</span>
      </button>
      
      <button 
        onClick={() => handleNav(AppMode.PROGRESS)}
        className={navItemClass(AppMode.PROGRESS)}
      >
        <div className={iconClass(AppMode.PROGRESS)}>
           <BarChart2 className="size-6" />
        </div>
        <span className="text-[10px] font-medium transition-opacity">Πρόοδος</span>
      </button>
    </nav>
  );
};