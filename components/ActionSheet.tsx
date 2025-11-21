import React from 'react';
import { AppMode } from '../types';
import { Mic, MessageSquare, Camera, Video, X } from 'lucide-react';

interface ActionSheetProps {
  onClose: () => void;
  onSelectMode: (mode: AppMode) => void;
}

export const ActionSheet: React.FC<ActionSheetProps> = ({ onClose, onSelectMode }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-t-3xl bg-white dark:bg-slate-900 p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Choose AI Assistant</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="size-6 text-slate-500" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => onSelectMode(AppMode.LIVE)}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-rose-50 dark:bg-rose-900/20 p-6 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-colors border-2 border-transparent hover:border-rose-200"
          >
            <div className="p-3 rounded-full bg-rose-500 text-white">
              <Mic className="size-6" />
            </div>
            <div className="text-center">
               <p className="font-bold text-slate-900 dark:text-white">Live Coach</p>
               <p className="text-xs text-slate-500">Real-time Voice</p>
            </div>
          </button>

          <button 
            onClick={() => onSelectMode(AppMode.CHAT)}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-blue-50 dark:bg-blue-900/20 p-6 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors border-2 border-transparent hover:border-blue-200"
          >
            <div className="p-3 rounded-full bg-blue-500 text-white">
              <MessageSquare className="size-6" />
            </div>
            <div className="text-center">
               <p className="font-bold text-slate-900 dark:text-white">AI Chat</p>
               <p className="text-xs text-slate-500">Search & Thinking</p>
            </div>
          </button>

          <button 
            onClick={() => onSelectMode(AppMode.VISION)}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 p-6 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors border-2 border-transparent hover:border-emerald-200"
          >
            <div className="p-3 rounded-full bg-emerald-500 text-white">
              <Camera className="size-6" />
            </div>
            <div className="text-center">
               <p className="font-bold text-slate-900 dark:text-white">Food Lens</p>
               <p className="text-xs text-slate-500">Analyze Meals</p>
            </div>
          </button>

          <button 
             onClick={() => onSelectMode(AppMode.VISION)} // Re-using vision component for simplicity, handled internally
             className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-purple-50 dark:bg-purple-900/20 p-6 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors border-2 border-transparent hover:border-purple-200"
          >
            <div className="p-3 rounded-full bg-purple-500 text-white">
              <Video className="size-6" />
            </div>
            <div className="text-center">
               <p className="font-bold text-slate-900 dark:text-white">Video Coach</p>
               <p className="text-xs text-slate-500">Check Form</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
