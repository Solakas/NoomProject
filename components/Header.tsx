import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-10 flex items-center bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md p-4 pb-3 border-b border-slate-100 dark:border-slate-800">
      <div className="flex size-10 shrink-0 items-center justify-center text-green-500 bg-green-50 dark:bg-green-900/20 rounded-full">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-leaf"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
      </div>
      <div className="flex-1 px-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Σήμερα · 20 Νοε</p>
        <h1 className="text-xl font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-100">Καλημέρα, Μαρία</h1>
      </div>
      <div className="flex w-10 items-center justify-end">
        <img 
          className="size-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm" 
          src="https://picsum.photos/id/64/200/200" 
          alt="Profile" 
        />
      </div>
    </header>
  );
};
