
import React, { useState, useEffect } from 'react';
import { NutritionData, Affirmation, Lesson as HomeLesson } from '../types';
import { Lesson as ContentLesson, Step } from '../content/lessons/types';
import { COURSE_ENERGY_BASICS, ERA1_FOUNDATIONS_COURSES } from '../content/lessons/era1-foundations';
import { ERA2_DAILY_LIFE_COURSES } from '../content/lessons/era2-daily-life';
import { ERA3_MIND_RELATIONSHIP_COURSES } from '../content/lessons/era3-mindset';
import { COLOR_MAP, BREAKFAST_IDEA } from '../constants';
import { GeminiService } from '../services/gemini';
import { AudioUtils } from '../services/audio';
import { Loader2, Play, Volume2, X, ChevronRight, CheckCircle2, AlertCircle, ArrowRight, Map as MapIcon, Plus, ChefHat } from 'lucide-react';
import toast from 'react-hot-toast';

interface HomeViewProps {
  data: NutritionData;
  affirmation: Affirmation;
  lesson: HomeLesson;
  onOpenRoadmap: () => void;
  onLogMeal: () => void;
  onOpenRecipeAssistant: () => void;
  targetLessonId: string | null;
  currentLessonId: string;
  completedLessonIds: string[];
  onLessonCompleted: (lessonId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ 
  data, affirmation, lesson, 
  onOpenRoadmap, onLogMeal, onOpenRecipeAssistant, 
  targetLessonId, currentLessonId, completedLessonIds, onLessonCompleted 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Lesson Player State
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState<ContentLesson | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Interaction State
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'correct' | 'error'>('idle');
  const [reflectionText, setReflectionText] = useState('');

  // Helper to find any lesson from Era 1, Era 2 or Era 3
  const findLessonById = (id: string): ContentLesson | undefined => {
      const allCourses = [...ERA1_FOUNDATIONS_COURSES, ...ERA2_DAILY_LIFE_COURSES, ...ERA3_MIND_RELATIONSHIP_COURSES];
      for (const course of allCourses) {
          const found = course.lessons.find(l => l.lessonId === id);
          if (found) return found;
      }
      return undefined;
  };

  // Initialize lesson content based on props
  useEffect(() => {
    // Priority: targetLessonId (deep link) -> currentLessonId (progress)
    const idToLoad = targetLessonId || currentLessonId;
    
    if (idToLoad) {
        const target = findLessonById(idToLoad);
        if (target) {
            setActiveLesson(target);
            
            // Check if this specific lesson is already completed
            const isAlreadyDone = completedLessonIds.includes(target.lessonId);
            setIsCompleted(isAlreadyDone);
            setLessonProgress(isAlreadyDone ? 100 : 0);

            // If it was explicitly requested via Roadmap, open the modal
            if (targetLessonId) {
                setIsLessonOpen(true);
                setCurrentStepIndex(0);
            }
        }
    }
  }, [targetLessonId, currentLessonId, completedLessonIds]);

  const handlePlayAffirmation = async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      const audioBufferData = await GeminiService.generateSpeech(affirmation.text);
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const buffer = await AudioUtils.decodeAudioData(audioBufferData, ctx, 24000);
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      source.onended = () => setIsPlaying(false);
    } catch (e) {
      console.error(e);
      setIsPlaying(false);
      toast.error("Could not play audio");
    }
  };

  // Lesson Player Handlers
  const handleStartLesson = () => {
    if (!activeLesson) return;
    setIsLessonOpen(true);
    setCurrentStepIndex(0);
    // If it's already completed, we just review it
    if (completedLessonIds.includes(activeLesson.lessonId)) {
        setIsCompleted(true);
    } else {
        setIsCompleted(false);
    }
  };

  const handleCloseLesson = () => {
    setIsLessonOpen(false);
    setSelectedOption(null);
    setQuizStatus('idle');
    setReflectionText('');
  };

  const handleNextStep = () => {
    if (!activeLesson) return;
    
    const nextIndex = currentStepIndex + 1;
    const totalSteps = activeLesson.steps.length;
    
    // Calculate precise progress for home card updates (only if not already 100)
    const newProgress = Math.round((nextIndex / totalSteps) * 100);
    if (!isCompleted && newProgress > lessonProgress) {
       setLessonProgress(newProgress);
    }

    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(nextIndex);
      // Reset step states
      setSelectedOption(null);
      setQuizStatus('idle');
      setReflectionText('');
    } else {
      // Complete
      if (!isCompleted) {
        setIsCompleted(true);
        setLessonProgress(100);
        toast.success("Lesson Completed!");
        onLessonCompleted(activeLesson.lessonId);
      } else {
        // Just close if reviewing
        handleCloseLesson();
      }
    }
  };

  const handleQuizCheck = (correctOptionId: string) => {
    if (selectedOption === correctOptionId) {
      setQuizStatus('correct');
      toast.success("Correct answer!");
    } else {
      setQuizStatus('error');
      toast.error("Not quite right, try again.");
    }
  };

  // Render content based on step type
  const renderStepContent = (step: Step) => {
    switch (step.type) {
      case 'info':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-center p-8 bg-blue-50 dark:bg-blue-900/20 rounded-3xl mb-6 shadow-inner">
               <div className="bg-white dark:bg-blue-900 p-4 rounded-full shadow-lg text-blue-500 animate-in zoom-in duration-500">
                  <CheckCircle2 className="size-12" />
               </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">{step.body}</p>
            <button 
              onClick={handleNextStep}
              className="w-full py-4 bg-peach text-slate-900 font-bold rounded-2xl mt-8 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-peach/20"
            >
              Next Step <ArrowRight className="size-5" />
            </button>
          </div>
        );
      case 'quiz':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-2xl border border-purple-100 dark:border-purple-900/30 mb-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-300">{step.body}</p>
             </div>

             <div className="space-y-3">
               {step.options.map((opt) => (
                 <button
                   key={opt.id}
                   onClick={() => {
                     if (quizStatus !== 'correct') {
                        setSelectedOption(opt.id);
                        setQuizStatus('idle');
                     }
                   }}
                   disabled={quizStatus === 'correct'}
                   className={`w-full p-5 text-left rounded-xl border-2 transition-all flex items-center justify-between active:scale-[0.99]
                     ${selectedOption === opt.id 
                        ? (quizStatus === 'correct' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : quizStatus === 'error' ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-peach bg-orange-50 dark:bg-orange-900/10')
                        : 'border-transparent bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                     }
                   `}
                 >
                   <span className={`font-medium ${selectedOption === opt.id ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>{opt.label}</span>
                   {selectedOption === opt.id && quizStatus === 'correct' && <CheckCircle2 className="text-green-500 size-5 animate-in zoom-in" />}
                   {selectedOption === opt.id && quizStatus === 'error' && <AlertCircle className="text-red-500 size-5 animate-in zoom-in" />}
                 </button>
               ))}
             </div>

             <div className="pt-4">
                {quizStatus === 'correct' ? (
                   <button 
                    onClick={handleNextStep}
                    className="w-full py-4 bg-green-500 text-white font-bold rounded-2xl shadow-lg shadow-green-500/20 hover:bg-green-600 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                   >
                    Continue <ArrowRight className="size-5" />
                   </button>
                ) : (
                   <button 
                    onClick={() => selectedOption && handleQuizCheck(step.correctOptionId)}
                    disabled={!selectedOption}
                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                   >
                    Check Answer
                   </button>
                )}
             </div>
          </div>
        );
      case 'reflection':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{step.body}</p>
            
            <textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder={step.placeholder}
              className="w-full h-40 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent focus:border-peach focus:ring-0 resize-none outline-none transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />

            <button 
              onClick={handleNextStep}
              disabled={!reflectionText.trim()}
              className="w-full py-4 bg-peach text-slate-900 font-bold rounded-2xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-peach/20"
            >
              Complete Reflection <ArrowRight className="size-5" />
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  // Calculate progress circle
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min((data.calories.burned / data.calories.target) * 100, 100);
  const offset = circumference - (percentage / 100) * circumference;

  // Modal Progress calculation
  const modalProgressPercentage = activeLesson 
    ? isCompleted 
      ? 100 
      : ((currentStepIndex + 1) / activeLesson.steps.length) * 100
    : 0;

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Calorie Card */}
      <section className="flex flex-col items-stretch justify-start rounded-3xl bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow border border-slate-100 dark:border-slate-800 p-5 group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Θερμίδες ημέρας</p>
            <p className="text-3xl font-extrabold leading-tight tracking-tighter text-slate-900 dark:text-white">
              {data.calories.current.toLocaleString('el-GR')} <span className="text-xl font-bold text-slate-500">kcal</span>
            </p>
            <p className="text-base font-medium text-slate-700 dark:text-slate-300">απομένουν</p>
          </div>
          
          <div className="relative size-24 flex items-center justify-center transition-transform group-hover:scale-105 duration-500">
            <svg className="transform -rotate-90 size-full">
              <circle className="text-slate-100 dark:text-slate-800" strokeWidth="6" stroke="currentColor" fill="transparent" r={radius} cx="50%" cy="50%" />
              <circle 
                className="text-teal transition-all duration-1000 ease-out" 
                strokeWidth="6" 
                strokeDasharray={circumference} 
                strokeDashoffset={offset} 
                strokeLinecap="round" 
                stroke="currentColor" 
                fill="transparent" 
                r={radius} 
                cx="50%" 
                cy="50%" 
              />
            </svg>
            <div className="absolute text-sm font-bold text-slate-800 dark:text-slate-200">
              {Math.round(percentage)}%
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
           <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Έφαγες: {data.calories.burned} kcal</span>
              <span>Στόχος: {data.calories.target} kcal</span>
           </div>
           <button 
             onClick={onLogMeal}
             className="w-full py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 dark:shadow-white/10"
           >
              <Plus className="size-4" /> Καταχώριση γεύματος
           </button>
        </div>
      </section>

      {/* Recipe Assistant Card */}
      <section className="rounded-3xl bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-900/30 p-6 relative overflow-hidden group hover:shadow-md transition-all duration-300 cursor-pointer" onClick={onOpenRecipeAssistant}>
          <div className="relative z-10 flex items-center justify-between">
              <div className="max-w-[70%]">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">Δεν ξέρεις τι να μαγειρέψεις;</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                      Βρες ιδέες με τα υλικά που έχεις στο σπίτι.
                  </p>
                  <div 
                    className="mt-4 inline-flex px-4 py-2 bg-orange-500 text-white text-sm font-bold rounded-xl shadow-md shadow-orange-500/20 group-hover:bg-orange-600 group-hover:scale-105 transition-all"
                  >
                      Βοηθός Μαγειρικής
                  </div>
              </div>
              <div className="p-4 bg-white dark:bg-orange-900 rounded-full shadow-sm group-hover:rotate-12 transition-transform duration-500">
                  <ChefHat className="size-8 text-orange-500" />
              </div>
          </div>
      </section>

      {/* Macros */}
      <section>
        <div className="flex items-center justify-between px-1 pb-3">
          <h3 className="text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">Μακροθρεπτικά</h3>
          <button className="flex items-center gap-1 text-sm font-semibold text-peach-dark hover:text-peach-DEFAULT transition-colors group">
            <span>Περισσότερα</span>
            <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {data.macros.map((macro) => {
             const pct = Math.min((macro.current / macro.target) * 100, 100);
             const styles = COLOR_MAP[macro.color] || COLOR_MAP.teal;
             return (
              <div key={macro.name} className="flex flex-col gap-2 rounded-2xl p-3 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{macro.name}</p>
                <p className="text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">{Math.round(macro.current)}/{macro.target}g</p>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${styles.bar} transition-all duration-1000`} 
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
             );
          })}
        </div>
      </section>

      {/* Affirmation */}
      <section className="relative flex items-center gap-4 rounded-2xl bg-purple-light/30 dark:bg-purple-900/20 p-5 border border-purple-100 dark:border-purple-900/30 hover:bg-purple-light/50 transition-colors">
         <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-purple-600 shadow-sm">
            <Volume2 className="size-6" />
         </div>
         <div className="flex flex-col flex-1">
           <p className="text-xs font-bold uppercase tracking-wide text-purple-600 dark:text-purple-400 mb-1">{affirmation.category}</p>
           <p className="font-medium leading-snug text-slate-900 dark:text-slate-100 text-sm italic">"{affirmation.text}"</p>
         </div>
         <button 
            onClick={handlePlayAffirmation}
            disabled={isPlaying}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-600 transition-colors active:scale-90"
         >
             {isPlaying ? <Loader2 className="animate-spin size-5" /> : <Play className="size-5" />}
         </button>
      </section>

      {/* Daily Lesson Card */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all">
        <div className="flex justify-between items-start">
             <p className="text-xs font-bold uppercase tracking-wide text-green-600 dark:text-green-400">
                {lesson.season}
             </p>
             {lessonProgress === 100 ? (
                 <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-[10px] font-bold uppercase rounded-full animate-in zoom-in">Completed</span>
             ) : (
                 <button onClick={onOpenRoadmap} className="text-[10px] font-bold text-peach-dark hover:underline flex items-center gap-1 group">
                    Δες το πλάνο της Εποχής <MapIcon className="size-3 group-hover:rotate-12 transition-transform" />
                 </button>
             )}
        </div>
        <div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-2">
            {activeLesson ? activeLesson.title : "Lesson Loading..."}
          </h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
            {activeLesson ? activeLesson.subtitle : ""}
          </p>
        </div>
        <div className="flex flex-col gap-2 mt-1">
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out ${lessonProgress === 100 ? 'bg-green-500' : 'bg-green'}`} 
              style={{ width: `${lessonProgress}%` }}
            ></div>
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lessonProgress === 100 ? 'Ολοκληρώθηκε!' : `${lessonProgress}% ολοκληρώθηκε`}
            </p>
            {lessonProgress > 0 && lessonProgress < 100 && activeLesson && (
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Βήμα {currentStepIndex + 1} από {activeLesson.steps.length}
                </p>
            )}
          </div>

          {/* Detailed Step Info for In-Progress */}
          {lessonProgress > 0 && lessonProgress < 100 && activeLesson && (
             <div className="mt-1 flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-2.5 border border-slate-100 dark:border-slate-800 animate-in fade-in">
                <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-peach/20 text-peach-dark">
                   <div className="size-1.5 rounded-full bg-peach-dark animate-pulse" />
                </div>
                <div className="flex-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Τρέχον Βήμα</p>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-1">
                        {activeLesson.steps[currentStepIndex].title}
                    </p>
                </div>
             </div>
          )}
        </div>
        <button 
          onClick={handleStartLesson}
          disabled={!activeLesson}
          className="mt-2 w-full rounded-xl bg-peach px-4 py-3 text-sm font-bold text-slate-900 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          {lessonProgress === 100 ? 'Επανάληψη μαθήματος' : (lessonProgress > 0 ? 'Συνέχισε το μάθημα' : 'Έναρξη μαθήματος')}
        </button>
      </section>

      {/* Breakfast Ideas */}
      <section className="flex items-center gap-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm mb-24 hover:shadow-md transition-all cursor-pointer active:scale-[0.99]">
        <img 
          className="size-16 shrink-0 rounded-xl object-cover" 
          src={BREAKFAST_IDEA.image} 
          alt="Breakfast" 
        />
        <div className="flex-1">
          <h4 className="font-bold text-slate-900 dark:text-white">{BREAKFAST_IDEA.title}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">{BREAKFAST_IDEA.subtitle}</p>
        </div>
        <button className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <ChevronRight className="size-5" />
        </button>
      </section>

      {/* Lesson Overlay / Modal */}
      {isLessonOpen && activeLesson && (
        <div className="fixed inset-0 z-50 flex flex-col bg-surface-light dark:bg-surface-dark animate-in slide-in-from-bottom duration-300">
            {/* Modal Header */}
            <div className="sticky top-0 z-20 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                    <button onClick={handleCloseLesson} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-90">
                        <X className="size-6 text-slate-500" />
                    </button>
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Lesson</span>
                        <span className="font-bold text-sm dark:text-white line-clamp-1">{activeLesson.title}</span>
                    </div>
                </div>
                <div className="text-xs font-medium text-slate-500">
                    {isCompleted ? 'Done' : `${currentStepIndex + 1} / ${activeLesson.steps.length}`}
                </div>
            </div>

            {/* Sticky Progress Bar */}
            <div className="sticky top-[73px] z-10 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md px-4 pb-4 pt-0 border-b border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400 mb-1.5">
                   <span>Progress</span>
                   <span>{Math.round(modalProgressPercentage)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ease-out ${isCompleted ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-peach'}`}
                      style={{ width: `${modalProgressPercentage}%` }}
                    ></div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 pb-24">
                {isCompleted && currentStepIndex === activeLesson.steps.length - 1 ? (
                   <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in zoom-in-95 duration-500">
                      <div className="size-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 mb-4 ring-4 ring-green-50 dark:ring-green-900/10 animate-in bounce-in duration-700">
                         <CheckCircle2 className="size-12" />
                      </div>
                      <div>
                          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Lesson Completed!</h2>
                          <p className="text-slate-600 dark:text-slate-300 max-w-xs mx-auto">Great job! You've mastered the basics. Keep up the good work.</p>
                      </div>
                      <button 
                         onClick={handleCloseLesson}
                         className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl"
                      >
                         Back to Dashboard
                      </button>
                   </div>
                ) : (
                   renderStepContent(activeLesson.steps[currentStepIndex])
                )}
            </div>
        </div>
      )}
    </div>
  );
};
