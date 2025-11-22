
import React, { useState, useMemo, useRef } from 'react';
import { FoodEntry } from '../types';
import { Plus, X, Sun, Utensils, IceCream, Moon, Coffee, Cookie, PartyPopper, Calendar } from 'lucide-react';

interface FoodJournalViewProps {
  history: FoodEntry[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onLogMeal: () => void;
  onEditMeal: (entry: FoodEntry) => void;
}

// Helper to format dates in Greek
const formatDateInGreek = (date: Date) => {
  const dayName = date.toLocaleDateString('el-GR', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('el-GR', { day: 'numeric', month: 'long' });
  // Capitalize first letter of day name
  return `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} · ${fullDate}`;
};

const isSameDay = (d1: Date, d2: Date) => {
  return d1.getDate() === d2.getDate() && 
         d1.getMonth() === d2.getMonth() && 
         d1.getFullYear() === d2.getFullYear();
};

// Meal Type Configuration for Icons/Colors
const MEAL_CONFIG: Record<string, { label: string; icon: any; colorClass: string }> = {
  breakfast: { label: 'ΠΡΩΙΝΟ', icon: Sun, colorClass: 'text-amber-500' },
  lunch: { label: 'ΜΕΣΗΜΕΡΙΑΝΟ', icon: Utensils, colorClass: 'text-green-500' },
  dinner: { label: 'ΒΡΑΔΙΝΟ', icon: Moon, colorClass: 'text-indigo-500' },
  snack: { label: 'ΣΝΑΚ', icon: IceCream, colorClass: 'text-sky-500' },
  snack_morning: { label: 'ΔΕΚΑΤΙΑΝΟ', icon: Coffee, colorClass: 'text-orange-400' },
  snack_afternoon: { label: 'ΑΠΟΓΕΥΜΑΤΙΝΟ', icon: Cookie, colorClass: 'text-pink-400' },
};

export const FoodJournalView: React.FC<FoodJournalViewProps> = ({ history, selectedDate, onDateSelect, onLogMeal, onEditMeal }) => {
  const [showStreakBanner, setShowStreakBanner] = useState(true);
  const today = new Date();
  const dateInputRef = useRef<HTMLInputElement>(null);

  // --- 1. Calendar Strip Logic ---
  const calendarDays = useMemo(() => {
    const days = [];
    // Center week around selectedDate or ensure it's visible
    // Let's just start the week from Monday containing the selectedDate
    const currentDay = selectedDate.getDay(); // 0=Sun, 1=Mon...
    const diff = selectedDate.getDate() - currentDay + (currentDay === 0 ? -6 : 1); // Adjust when day is Sunday to look back to previous Monday
    const monday = new Date(selectedDate);
    monday.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    return days;
  }, [selectedDate]);

  const getDayStatus = (date: Date) => {
    const isToday = isSameDay(date, today);
    const isSelected = isSameDay(date, selectedDate);
    const isFuture = date > today && !isToday;
    // Check if we have logs for this date
    const hasLogs = history.some(entry => isSameDay(new Date(entry.date), date));
    
    return { isToday, isSelected, isFuture, hasLogs };
  };

  // --- 2. Daily Stats Logic ---
  const displayedEntries = useMemo(() => {
    return history.filter(entry => isSameDay(new Date(entry.date), selectedDate));
  }, [history, selectedDate]);

  const dailyStats = useMemo(() => {
    const cals = displayedEntries.reduce((sum, e) => sum + e.totalCalories, 0);
    const p = displayedEntries.reduce((sum, e) => sum + e.totalMacros.protein, 0);
    const c = displayedEntries.reduce((sum, e) => sum + e.totalMacros.carbs, 0);
    const f = displayedEntries.reduce((sum, e) => sum + e.totalMacros.fat, 0);
    return { cals, p, c, f };
  }, [displayedEntries]);

  const plannedMeals = 5;
  const loggedCount = displayedEntries.length;
  const progressPercent = Math.min((loggedCount / plannedMeals) * 100, 100);

  // --- Render Helpers ---
  const renderMealCard = (entry: FoodEntry) => {
    const config = MEAL_CONFIG[entry.mealType] || MEAL_CONFIG.snack;
    const Icon = config.icon;
    
    return (
      <button 
        key={entry.id}
        onClick={() => onEditMeal(entry)}
        className="flex flex-col justify-between h-40 p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md border border-transparent hover:border-peach transition-all active:scale-95 text-left"
      >
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Icon className={`size-5 ${config.colorClass}`} />
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">{config.label}</span>
          </div>
          <h4 className="text-sm font-medium text-slate-900 dark:text-white leading-tight line-clamp-3">
             {entry.items.map(i => i.name).join(', ')}
          </h4>
        </div>
        <div className="text-right">
           <p className="text-lg font-bold text-slate-900 dark:text-white">
              {Math.round(entry.totalCalories)} <span className="text-sm font-normal text-slate-500">kcal</span>
           </p>
        </div>
      </button>
    );
  };

  return (
    <div className="flex flex-col h-full bg-surface-light dark:bg-surface-dark overflow-hidden">
      
      <div className="flex-1 overflow-y-auto pb-24">
        {/* 1. Header Area */}
        <header className="px-4 pt-6 pb-4 flex items-center justify-between">
           <div>
              <div className="flex items-center gap-2 mb-1">
                 <div className={`p-1.5 rounded-full ${isSameDay(selectedDate, today) ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                    {isSameDay(selectedDate, today) ? <Sun className="size-4" /> : <Calendar className="size-4" />}
                 </div>
                 <button onClick={() => dateInputRef.current?.showPicker()} className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-peach flex items-center gap-1">
                   {isSameDay(selectedDate, today) ? 'Σήμερα' : ''} · {formatDateInGreek(selectedDate).split(' · ')[1]}
                 </button>
                 {/* Hidden Date Picker */}
                 <input 
                   type="date" 
                   ref={dateInputRef} 
                   className="w-0 h-0 opacity-0 absolute"
                   onChange={(e) => {
                       if (e.target.valueAsDate) onDateSelect(e.target.valueAsDate);
                   }}
                 />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {isSameDay(selectedDate, today) ? "Καλημέρα, Μαρία" : "Ημερολόγιο Γευμάτων"}
              </h1>
           </div>
           <div className="shrink-0 flex gap-2">
               <button 
                  onClick={() => dateInputRef.current?.showPicker()}
                  className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-peach/20 hover:text-peach-dark transition-colors"
               >
                  <Calendar className="size-5" />
               </button>
              <img 
                src="https://picsum.photos/id/64/200/200" 
                alt="Avatar" 
                className="size-10 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm"
              />
           </div>
        </header>

        {/* 2. Weekly Calendar Strip */}
        <div className="px-4 mb-6">
           <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-1.5 rounded-full">
              {calendarDays.map((day) => {
                 const { isToday, isSelected, isFuture, hasLogs } = getDayStatus(day);
                 const dayName = day.toLocaleDateString('el-GR', { weekday: 'short' }).replace('.', '');
                 
                 if (isSelected) {
                    return (
                      <div key={day.toISOString()} className="flex flex-col items-center justify-center w-12 h-14 rounded-full bg-peach text-slate-900 shadow-md transform scale-105 transition-transform">
                         <span className="text-[10px] font-bold uppercase mb-0.5 opacity-80">{dayName}</span>
                         <span className="text-sm font-extrabold">{day.getDate()}</span>
                      </div>
                    );
                 }

                 return (
                   <button 
                      key={day.toISOString()} 
                      onClick={() => onDateSelect(day)}
                      className="flex flex-col items-center justify-center w-12 h-14 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors"
                   >
                      <span className="text-[10px] font-medium uppercase mb-0.5">{dayName}</span>
                      <span className={`text-sm font-medium mb-1 ${isToday ? 'text-peach-dark font-bold' : ''}`}>{day.getDate()}</span>
                      {!isFuture && !isToday && (
                         <div className={`size-1.5 rounded-full ${hasLogs ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                      )}
                      {isToday && <div className="size-1.5 rounded-full bg-peach" />}
                   </button>
                 );
              })}
           </div>
        </div>

        {/* 3. Daily Progress Card */}
        <div className="px-4 mb-6">
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                
                {/* Top Row: Circle + Text */}
                <div className="flex items-center gap-4 mb-5">
                   <div className="relative size-14 shrink-0">
                      <svg className="size-full transform -rotate-90">
                         <circle className="text-slate-100 dark:text-slate-700" strokeWidth="5" stroke="currentColor" fill="transparent" r="24" cx="50%" cy="50%" />
                         <circle 
                            className="text-peach" 
                            strokeWidth="5" 
                            strokeDasharray={2 * Math.PI * 24} 
                            strokeDashoffset={(2 * Math.PI * 24) * ((100 - progressPercent) / 100)} 
                            strokeLinecap="round" 
                            stroke="currentColor" 
                            fill="transparent" 
                            r="24" 
                            cx="50%" 
                            cy="50%" 
                         />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                         <span className="text-xs font-bold text-slate-900 dark:text-white">{Math.round(progressPercent)}%</span>
                      </div>
                   </div>
                   <div>
                      <p className="font-bold text-slate-900 dark:text-white text-lg leading-tight">{loggedCount}/{plannedMeals} γεύματα</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                         {progressPercent === 100 ? 'Ολοκληρώθηκε για σήμερα!' : 'Συνέχισε έτσι!'}
                      </p>
                   </div>
                </div>

                {/* Totals Row */}
                <div className="pb-5 mb-5 border-b border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                   <span className="font-bold text-slate-900 dark:text-white">Σύνολο: {Math.round(dailyStats.cals)} kcal</span> 
                   <span className="mx-2">·</span> 
                   Π: {Math.round(dailyStats.p)}g · Υ: {Math.round(dailyStats.c)}g · Λ: {Math.round(dailyStats.f)}g
                </div>

                {/* Streak Banner - Only show if viewing Today */}
                {showStreakBanner && isSameDay(selectedDate, today) && (
                    <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                        <PartyPopper className="size-6 text-blue-500 shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <h3 className="font-bold text-blue-600 dark:text-blue-400 text-sm">Συνέχισε το σερί σου!</h3>
                            <p className="text-xs text-blue-500/80 dark:text-blue-300/80 mt-0.5 leading-relaxed">
                               Κατάγραψε τα γεύματά σου για 3 συνεχόμενες ημέρες για να ξεκλειδώσεις νέες πληροφορίες!
                            </p>
                        </div>
                        <button onClick={() => setShowStreakBanner(false)} className="text-blue-400 hover:text-blue-600">
                            <X className="size-5" />
                        </button>
                    </div>
                )}
            </div>
        </div>

        {/* 4. Meals Grid */}
        <div className="px-4">
           {displayedEntries.length > 0 ? (
               <div className="grid grid-cols-2 gap-4">
                  {displayedEntries.map(renderMealCard)}
               </div>
           ) : (
               <div className="text-center py-10">
                   <p className="text-slate-400 text-sm font-medium">
                       {isSameDay(selectedDate, today) 
                          ? 'Δεν έχεις καταγράψει γεύματα σήμερα.' 
                          : 'Κανένα γεύμα για αυτή την ημερομηνία.'}
                   </p>
                   <p className="text-slate-400 text-xs mt-1">Πάτησε το κουμπί + για να προσθέσεις.</p>
               </div>
           )}
        </div>
      </div>

      {/* 5. Floating Action Button */}
      <div className="absolute bottom-24 right-4 z-10">
         <button 
            onClick={onLogMeal}
            className="size-16 rounded-full bg-peach hover:bg-orange-400 text-white shadow-lg shadow-peach/40 flex items-center justify-center transition-transform active:scale-95 hover:scale-105"
         >
            <Plus className="size-8" />
         </button>
      </div>

    </div>
  );
};
