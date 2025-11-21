import React, { useState, useMemo } from 'react';
import { ERA1_FOUNDATIONS_COURSES } from '../content/lessons/era1-foundations';
import { ArrowLeft, Check, Lock, Clock, Play, ChevronRight } from 'lucide-react';
import { Lesson as ContentLesson } from '../content/lessons/types';

interface RoadmapViewProps {
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({ onBack, onOpenLesson }) => {
  const [nudgeModalLessonId, setNudgeModalLessonId] = useState<string | null>(null);

  // Flatten all lessons from the Era to create a continuous journey
  const allLessons = useMemo(() => {
    return ERA1_FOUNDATIONS_COURSES.flatMap(course => course.lessons);
  }, []);

  // Mock Progress: Reset to start (Lesson 1)
  const currentLessonId = 'energy-01-calories-basics';
  const currentIndex = allLessons.findIndex(l => l.lessonId === currentLessonId);
  
  const completedCount = currentIndex; 
  const totalCount = allLessons.length;
  const totalMinutes = allLessons.reduce((acc, l) => acc + l.estimatedMinutes, 0);
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const handleLessonClick = (lesson: ContentLesson, index: number) => {
    if (index < currentIndex) {
      // Completed: Review
      onOpenLesson(lesson.lessonId);
    } else if (index === currentIndex) {
      // Today: Start/Continue
      onOpenLesson(lesson.lessonId);
    } else {
      // Upcoming: Nudge
      setNudgeModalLessonId(lesson.lessonId);
    }
  };

  const confirmNudge = () => {
    if (nudgeModalLessonId) {
      onOpenLesson(nudgeModalLessonId);
      setNudgeModalLessonId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-surface-light dark:bg-surface-dark overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 p-4 pb-2">
           <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
               <ArrowLeft className="size-6" />
           </button>
           <div>
               <h2 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">Εποχή 1 – Θεμέλια</h2>
               <p className="text-xs text-slate-500 dark:text-slate-400">Χτίζοντας υγιείς σχέσεις με την τροφή</p>
           </div>
        </div>
        
        <div className="px-6 pb-6 pt-2 space-y-3">
           <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{totalCount} μαθήματα · ~{Math.round(totalMinutes / 60)} ώρες σύνολο</span>
              <span>{completedCount}/{totalCount} έτοιμα</span>
           </div>
           {/* Progress Bar */}
           <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-peach rounded-full transition-all duration-1000" 
                style={{ width: `${progressPercent}%` }}
              />
           </div>
        </div>
      </div>

      {/* Timeline Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 relative">
        {/* Vertical Line */}
        <div className="absolute left-[43px] top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />

        <div className="space-y-8 pb-24">
            {allLessons.map((lesson, index) => {
                const isCompleted = index < currentIndex;
                const isCurrent = index === currentIndex;
                const isUpcoming = index > currentIndex;

                return (
                    <div key={lesson.lessonId} className="relative flex items-start group">
                        {/* Node Marker */}
                        <div className={`absolute left-[9px] z-10 flex size-8 items-center justify-center rounded-full border-4 transition-colors
                            ${isCompleted ? 'bg-green-500 border-green-100 dark:border-green-900 text-white' : ''}
                            ${isCurrent ? 'bg-peach border-peach-light dark:border-peach-dark/30 text-slate-900 animate-pulse ring-4 ring-peach/20' : ''}
                            ${isUpcoming ? 'bg-surface-light dark:bg-surface-dark border-slate-300 dark:border-slate-600' : ''}
                        `}>
                            {isCompleted && <Check className="size-4" strokeWidth={3} />}
                            {isCurrent && <Play className="size-3 fill-current ml-0.5" />}
                            {isUpcoming && <div className="size-2 rounded-full bg-slate-300 dark:bg-slate-600" />}
                        </div>

                        {/* Card */}
                        <div 
                            onClick={() => handleLessonClick(lesson, index)}
                            className={`ml-14 w-full rounded-2xl p-4 border transition-all cursor-pointer active:scale-[0.98]
                            ${isCompleted ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30' : ''}
                            ${isCurrent ? 'bg-white dark:bg-slate-800 border-peach shadow-lg shadow-peach/10' : ''}
                            ${isUpcoming ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-80 hover:opacity-100' : ''}
                        `}>
                            <div className="flex items-start justify-between mb-2">
                                <span className={`text-[10px] uppercase font-bold tracking-wide
                                    ${isCompleted ? 'text-green-600 dark:text-green-400' : ''}
                                    ${isCurrent ? 'text-peach-dark' : ''}
                                    ${isUpcoming ? 'text-slate-400' : ''}
                                `}>
                                    {isCompleted ? 'Ολοκληρωμένο' : isCurrent ? 'Σημερινό μάθημα' : 'Επόμενο'}
                                </span>
                                <div className="flex items-center gap-1 text-xs text-slate-400">
                                    <Clock className="size-3" />
                                    <span>{lesson.estimatedMinutes}'</span>
                                </div>
                            </div>
                            
                            <h3 className={`font-bold text-base mb-1 ${isUpcoming ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                                {lesson.title}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                                {lesson.subtitle}
                            </p>

                            {isCurrent ? (
                                <button className="w-full py-2.5 bg-peach text-slate-900 text-sm font-bold rounded-xl flex items-center justify-center gap-2 hover:brightness-105 transition-all">
                                    <Play className="size-4" fill="currentColor" /> 
                                    {lesson.status === 'in_progress' ? 'Συνέχισε' : 'Έναρξη'}
                                </button>
                            ) : isCompleted ? (
                                <button className="px-3 py-1.5 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors">
                                    Επανάληψη
                                </button>
                            ) : (
                                <div className="flex items-center gap-1 text-xs font-medium text-slate-400">
                                    <Lock className="size-3" /> Προτείνεται να περιμένει
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      {/* Sticky Footer CTA */}
      <div className="border-t border-slate-100 dark:border-slate-800 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-lg p-4 pb-8">
          {currentIndex < totalCount ? (
             <button 
               onClick={() => onOpenLesson(allLessons[currentIndex].lessonId)}
               className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl hover:scale-[1.02] transition-transform"
             >
                <div className="flex flex-col items-start">
                    <span className="text-[10px] uppercase font-bold opacity-70">Συνέχισε το ταξίδι</span>
                    <span className="font-bold text-sm">Πήγαινε στο σημερινό μάθημα</span>
                </div>
                <div className="bg-white/20 dark:bg-black/10 p-2 rounded-full">
                    <ChevronRight className="size-5" />
                </div>
             </button>
          ) : (
              <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/50 text-center">
                  <p className="font-bold text-green-700 dark:text-green-300">Συγχαρητήρια! 🎉</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Ολοκλήρωσες την Εποχή 1.</p>
              </div>
          )}
      </div>

      {/* Pacing Nudge Modal */}
      {nudgeModalLessonId && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
              <div className="w-full max-w-md bg-surface-light dark:bg-surface-dark rounded-t-3xl p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom">
                  <div className="flex justify-center mb-6">
                      <div className="p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400">
                          <Clock className="size-8" />
                      </div>
                  </div>
                  <h3 className="text-xl font-bold text-center text-slate-900 dark:text-white mb-2">Θέλεις να προχωρήσεις πιο γρήγορα;</h3>
                  <p className="text-center text-slate-600 dark:text-slate-300 mb-8">
                      Για πιο σταθερή αλλαγή συνηθειών, προτείνουμε να παίρνεις τα μαθήματα με τη σειρά, ένα την ημέρα. Η αληθινή αλλαγή θέλει χρόνο.
                  </p>
                  <div className="flex flex-col gap-3">
                      <button 
                        onClick={confirmNudge}
                        className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl"
                      >
                          Συνέχιση στο μάθημα
                      </button>
                      <button 
                        onClick={() => setNudgeModalLessonId(null)}
                        className="w-full py-4 text-slate-500 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                          Μείνε στο πλάνο
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};