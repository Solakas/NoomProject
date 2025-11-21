
import React, { useState, useEffect, useMemo } from 'react';
import { FoodEntry, UserProfile, Goal, WeightEntry, GoalType, ActivityLevel, Gender, PsychologyInsight } from '../types';
import { GeminiService } from '../services/gemini';
import { BarChart2, Flame, BookOpen, Target, Scale, TrendingUp, BrainCircuit, Settings, Plus, ChevronRight, X, Check, Info, Edit2, Calendar, Calculator } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProgressViewProps {
  foodHistory: FoodEntry[];
  weightHistory: WeightEntry[];
  userProfile: UserProfile;
  goal: Goal;
  onUpdateProfile: (p: UserProfile) => void;
  onUpdateGoal: (g: Goal) => void;
  onLogWeight: (w: WeightEntry) => void;
}

// --- Helper Functions ---

const calculateTDEE = (profile: UserProfile): number => {
  // Mifflin-St Jeor Equation
  let bmr = 10 * profile.startWeight + 6.25 * profile.height - 5 * profile.age;
  if (profile.gender === 'male') bmr += 5;
  else bmr -= 161; // Female and Other default

  const multipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    high: 1.725
  };

  return Math.round(bmr * (multipliers[profile.activity] || 1.2));
};

const formatDateGreek = (date: Date) => date.toLocaleDateString('el-GR', { day: 'numeric', month: 'short' });

// --- Components ---

export const ProgressView: React.FC<ProgressViewProps> = ({ 
  foodHistory, weightHistory, userProfile, goal, 
  onUpdateProfile, onUpdateGoal, onLogWeight 
}) => {
  
  const [showGoalWizard, setShowGoalWizard] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showCalorieSheet, setShowCalorieSheet] = useState(false);
  const [showProjectionModal, setShowProjectionModal] = useState(false);
  const [insights, setInsights] = useState<PsychologyInsight | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Calculate Streaks
  const streaks = useMemo(() => {
    // Simplified streak logic
    const distinctDates = new Set(foodHistory.map(f => new Date(f.date).toDateString()));
    const mealStreak = distinctDates.size; // Mock logic: total active days
    
    // Mock learning streak
    return { meal: mealStreak > 0 ? mealStreak : 0, learning: 3 }; 
  }, [foodHistory]);

  // Latest weight
  const latestWeight = weightHistory[weightHistory.length - 1]?.weight || userProfile.startWeight;

  // Load Insights on mount if history exists
  useEffect(() => {
    if (foodHistory.length > 0 && !insights) {
      setLoadingInsights(true);
      GeminiService.analyzeEatingPsychology(foodHistory)
        .then(setInsights)
        .catch(console.error)
        .finally(() => setLoadingInsights(false));
    }
  }, [foodHistory]);

  return (
    <div className="flex flex-col h-full bg-surface-light dark:bg-surface-dark overflow-y-auto pb-24">
      
      {/* Header */}
      <header className="px-4 pt-6 pb-2 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md">
         <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Η Πρόοδός σου</h1>
         <p className="text-sm text-slate-500 dark:text-slate-400">Στατιστικά, στόχοι & ψυχολογία</p>
      </header>

      <div className="p-4 space-y-6">
        
        {/* 1. Streaks Section */}
        <section className="grid grid-cols-2 gap-3">
           <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl border border-orange-100 dark:border-orange-900/30 flex flex-col justify-between h-28 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-10">
                  <Flame className="size-12 text-orange-500" />
               </div>
               <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 font-bold text-xs uppercase tracking-wide">
                   <Flame className="size-4" /> Σερί γευμάτων
               </div>
               <div>
                   <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{streaks.meal} <span className="text-sm font-medium">ημέρες</span></p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight mt-1">Συνέχισε έτσι για καλύτερη εικόνα!</p>
               </div>
           </div>
           
           <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/30 flex flex-col justify-between h-28 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-10">
                  <BookOpen className="size-12 text-blue-500" />
               </div>
               <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wide">
                   <BookOpen className="size-4" /> Σερί μάθησης
               </div>
               <div>
                   <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{streaks.learning} <span className="text-sm font-medium">ημέρες</span></p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight mt-1">12/20 μαθήματα της Εποχής.</p>
               </div>
           </div>
        </section>

        {/* 2. Goals & Calorie Budget */}
        <section className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
           <div className="flex items-center justify-between mb-4">
               <h2 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                   <Target className="size-5 text-peach-dark" /> Στόχοι
               </h2>
               <button 
                 onClick={() => setShowGoalWizard(true)}
                 className="text-xs font-bold text-peach-dark hover:bg-peach/10 px-2 py-1 rounded-lg transition-colors"
               >
                 {goal.type ? 'Επεξεργασία' : 'Ορισμός'}
               </button>
           </div>

           <div className="space-y-4">
              {/* Goal Status */}
              <div className="bg-slate-50 dark:bg-slate-700/30 rounded-2xl p-4 flex items-center gap-4">
                  <div className="size-10 rounded-full bg-peach/20 text-peach-dark flex items-center justify-center shrink-0">
                      {goal.type === 'weight_loss' ? <TrendingUp className="size-5 rotate-180" /> : <TrendingUp className="size-5" />}
                  </div>
                  <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {goal.type === 'weight_loss' ? 'Απώλεια Βάρους' : goal.type === 'muscle_gain' ? 'Αύξηση Μυών' : 'Διατήρηση'}
                      </p>
                      {goal.targetWeight && (
                        <p className="text-xs text-slate-500 dark:text-slate-300">
                           Στόχος: {goal.targetWeight} kg <span className="opacity-50">|</span> Από: {userProfile.startWeight} kg
                        </p>
                      )}
                  </div>
              </div>

              {/* Calorie Budget */}
              <div>
                  <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ημερήσιος στόχος θερμίδων</p>
                      <button onClick={() => setShowCalorieSheet(true)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full">
                          <Settings className="size-4 text-slate-400" />
                      </button>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {goal.targetCalories.toLocaleString('el-GR')} <span className="text-lg font-bold text-slate-400">kcal</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Υπολογισμένο για {userProfile.activity === 'sedentary' ? 'καθιστική ζωή' : 'δραστήριο τρόπο ζωής'}.</p>
              </div>
           </div>
        </section>

        {/* 3. Weight & Chart */}
        <section className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
               <h2 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                   <Scale className="size-5 text-teal-500" /> Βάρος
               </h2>
               <button 
                  onClick={() => setShowWeightModal(true)}
                  className="flex items-center gap-1 text-xs font-bold bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 px-3 py-1.5 rounded-full hover:bg-teal-100 transition-colors"
               >
                   <Plus className="size-3" /> Καταγραφή
               </button>
            </div>
            
            <div className="mb-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">Τελευταία καταγραφή</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{latestWeight}</span>
                    <span className="font-bold text-slate-500">kg</span>
                    <span className="text-xs text-slate-400 ml-1">({formatDateGreek(weightHistory[weightHistory.length-1]?.date || new Date())})</span>
                </div>
            </div>

            {/* Custom Simple SVG Chart */}
            <div className="h-40 w-full bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 relative">
                {weightHistory.length < 2 ? (
                    <div className="absolute inset-0 flex items-center justify-center text-center p-4">
                        <p className="text-xs text-slate-400">Καταχώρισε μερικά βάρη για να δεις το γράφημα.</p>
                    </div>
                ) : (
                   <WeightChart history={weightHistory} />
                )}
            </div>
        </section>

        {/* 4. Goal Projection */}
        <section className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute -right-6 -top-6 size-32 bg-white/5 rounded-full blur-3xl"></div>
            
            <div className="flex items-start gap-3 mb-4 relative">
                <div className="p-2 bg-white/10 rounded-lg">
                    <Target className="size-6 text-peach" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg">Πότε θα φτάσω τον στόχο;</h3>
                    {/* Calculation Logic: (Current - Target) / WeeklyRate */}
                    {goal.targetWeight && goal.weeklyRate && goal.weeklyRate !== 0 ? (
                        (() => {
                            const diff = latestWeight - goal.targetWeight;
                            // Handle potential negative/zero rate for safety
                            const rate = Math.abs(goal.weeklyRate); 
                            const weeks = diff / rate; 
                            
                            if (weeks <= 0 && goal.type === 'weight_loss') return <p className="text-sm text-slate-300">Έχεις ήδη φτάσει τον στόχο σου! 🎉</p>;

                            const targetDate = new Date();
                            targetDate.setDate(targetDate.getDate() + (weeks * 7));
                            const month = targetDate.toLocaleString('el-GR', { month: 'long' });
                            
                            return (
                                <div className="mt-1">
                                   <p className="text-2xl font-bold text-peach">~ {targetDate.getDate()} {month}</p>
                                   <p className="text-xs text-slate-400 mt-1">Αν συνεχίσεις με τον τωρινό ρυθμό.</p>
                                </div>
                            );
                        })()
                    ) : (
                       <p className="text-sm text-slate-300 mt-1">Όρισε στόχο βάρους για να δεις εκτίμηση.</p>
                    )}
                </div>
            </div>
            
            {goal.targetWeight && (
                <div className="mt-2 relative">
                    <div className="flex justify-between text-xs font-medium text-slate-400 mb-2">
                        <span>Πρόοδος</span>
                        <span>{Math.round(((userProfile.startWeight - latestWeight) / (userProfile.startWeight - goal.targetWeight)) * 100) || 0}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-4">
                        <div 
                           className="h-full bg-peach rounded-full" 
                           style={{ width: `${Math.min(Math.max(((userProfile.startWeight - latestWeight) / (userProfile.startWeight - goal.targetWeight)) * 100, 0), 100)}%` }}
                        />
                    </div>

                    <button 
                       onClick={() => setShowProjectionModal(true)}
                       className="w-full py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold text-white transition-colors flex items-center justify-center gap-1"
                    >
                       Πώς υπολογίζεται; <ChevronRight className="size-3" />
                    </button>
                </div>
            )}
        </section>

        {/* 5. Psychology Insights */}
        <section className="bg-purple-50 dark:bg-purple-900/10 rounded-3xl p-5 border border-purple-100 dark:border-purple-900/30">
            <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="size-5 text-purple-600 dark:text-purple-400" />
                <h2 className="font-bold text-lg text-purple-900 dark:text-purple-100">Ψυχολογία & Συνήθειες</h2>
            </div>

            {loadingInsights ? (
                <div className="flex flex-col items-center py-8 text-purple-400">
                    <div className="animate-spin mb-2"><BrainCircuit className="size-6" /></div>
                    <span className="text-xs font-medium">Η Μαρία αναλύει τα δεδομένα...</span>
                </div>
            ) : insights ? (
                <div className="space-y-5">
                    <div>
                        <h4 className="text-xs font-bold uppercase text-purple-500 mb-2">Τι σου αρεσει</h4>
                        <ul className="space-y-2">
                            {insights.likes.map((like, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <Check className="size-4 text-green-500 shrink-0 mt-0.5" />
                                    {like}
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    {insights.riskPatterns.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold uppercase text-red-500 mb-2">Σημεια Προσοχης</h4>
                            <ul className="space-y-2">
                                {insights.riskPatterns.map((risk, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                        <Info className="size-4 text-red-500 shrink-0 mt-0.5" />
                                        {risk}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm">
                         <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Reflection of the day</h4>
                         <p className="text-sm font-medium text-slate-800 dark:text-slate-200 italic">
                             "{insights.reflectionQuestion}"
                         </p>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-slate-500">Κατάγραψε μερικά γεύματα για να δεις insights.</p>
            )}
        </section>

      </div>

      {/* --- MODALS --- */}

      {/* Goal Projection Modal */}
      {showProjectionModal && (
          <GoalProjectionModal 
             currentWeight={latestWeight}
             targetWeight={goal.targetWeight || userProfile.startWeight}
             weeklyRate={goal.weeklyRate || 0}
             onClose={() => setShowProjectionModal(false)}
          />
      )}

      {/* Goal Wizard Modal */}
      {showGoalWizard && (
          <GoalWizard 
            currentProfile={userProfile} 
            currentGoal={goal} 
            onClose={() => setShowGoalWizard(false)} 
            onSave={(p, g) => {
                onUpdateProfile(p);
                onUpdateGoal(g);
                setShowGoalWizard(false);
                toast.success("Ο στόχος ενημερώθηκε!");
            }} 
          />
      )}

      {/* Weight Log Modal */}
      {showWeightModal && (
          <WeightLogModal 
             onClose={() => setShowWeightModal(false)}
             onSave={(w) => {
                 onLogWeight(w);
                 setShowWeightModal(false);
                 toast.success("Το βάρος καταγράφηκε!");
             }}
          />
      )}

      {/* Calorie Adjust Sheet */}
      {showCalorieSheet && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
              <div className="w-full max-w-md bg-surface-light dark:bg-surface-dark rounded-t-3xl p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Ρύθμιση θερμίδων</h3>
                  <p className="text-sm text-slate-500 mb-6">Προσαρμογή του ημερήσιου στόχου. Το προτεινόμενο είναι {calculateTDEE(userProfile) + (goal.weeklyRate || 0) * 1100} kcal.</p>
                  
                  <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl mb-6">
                      <button onClick={() => onUpdateGoal({...goal, targetCalories: Math.max(1200, goal.targetCalories - 50)})} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-sm"><TrendingUp className="size-5 rotate-180" /></button>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{goal.targetCalories}</span>
                      <button onClick={() => onUpdateGoal({...goal, targetCalories: goal.targetCalories + 50})} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-sm"><TrendingUp className="size-5" /></button>
                  </div>

                  <button onClick={() => setShowCalorieSheet(false)} className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl">
                      Εντάξει
                  </button>
              </div>
          </div>
      )}

    </div>
  );
};

// --- Sub-Components ---

const WeightChart: React.FC<{ history: WeightEntry[] }> = ({ history }) => {
    // Simple SVG chart
    const data = [...history].sort((a,b) => a.date.getTime() - b.date.getTime());
    const weights = data.map(d => d.weight);
    const minW = Math.min(...weights) - 1;
    const maxW = Math.max(...weights) + 1;
    
    const width = 300; 
    const height = 120;
    
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((d.weight - minW) / (maxW - minW)) * height;
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            {/* Grid lines */}
            <line x1="0" y1="0" x2={width} y2="0" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
            <line x1="0" y1={height/2} x2={width} y2={height/2} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
            <line x1="0" y1={height} x2={width} y2={height} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
            
            {/* Path */}
            <polyline 
                points={points} 
                fill="none" 
                stroke="#FFC89A" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            
            {/* Dots */}
            {data.map((d, i) => {
                const x = (i / (data.length - 1)) * width;
                const y = height - ((d.weight - minW) / (maxW - minW)) * height;
                return (
                    <g key={i}>
                        <circle cx={x} cy={y} r="4" className="fill-peach stroke-white dark:stroke-slate-800 stroke-2" />
                    </g>
                );
            })}
        </svg>
    );
};

const GoalProjectionModal: React.FC<{ 
  currentWeight: number; 
  targetWeight: number; 
  weeklyRate: number; 
  onClose: () => void; 
}> = ({ currentWeight, targetWeight, weeklyRate, onClose }) => {
  
  // Calculate Chart Data with realistic non-linear projection
  const chartData = useMemo(() => {
    if (!weeklyRate || Math.abs(weeklyRate) < 0.1) return null;

    const rate = Math.abs(weeklyRate);
    const totalDiff = Math.abs(currentWeight - targetWeight);
    const isWeightLoss = currentWeight > targetWeight;
    
    // Estimate weeks (cap at ~1.5 years or 75 weeks for display sanity)
    const estimatedWeeks = Math.ceil(totalDiff / rate);
    const maxWeeks = Math.min(estimatedWeeks, 75); 

    const points = [];
    
    // Start point
    points.push({ week: 0, ideal: currentWeight, realistic: currentWeight });

    let currentSimulatedWeight = currentWeight;

    for (let i = 1; i <= maxWeeks; i++) {
        // Ideal line calculation
        const progress = i / estimatedWeeks;
        const idealWeight = isWeightLoss 
             ? Math.max(targetWeight, currentWeight - (i * rate))
             : Math.min(targetWeight, currentWeight + (i * rate));

        // Realistic calculation: Random walk with bias towards goal
        // Bias: The weekly rate.
        // Noise: Fluctuations (water, salt, etc)
        
        const trend = isWeightLoss ? -rate : rate;
        
        // Fluctuation: Random value between -0.8kg and +0.4kg (weight loss usually has bigger drops and small rebounds)
        // We scale fluctuation by the rate to be proportional
        const fluctuation = (Math.random() * 1.5 - 0.8) * Math.max(rate, 0.5);
        
        // Apply trend + fluctuation
        currentSimulatedWeight += trend + fluctuation;

        // Correction: Don't let realistic deviate TOO wildly from ideal (e.g. max 2.5kg apart)
        const deviation = currentSimulatedWeight - idealWeight;
        if (Math.abs(deviation) > 2.5) {
            currentSimulatedWeight -= deviation * 0.1; // Correction pull
        }
        
        // Smooth finish: if we are very close to target week, pull harder to target
        if (i > maxWeeks - 5) {
             const remaining = maxWeeks - i;
             currentSimulatedWeight = (currentSimulatedWeight * remaining + targetWeight) / (remaining + 1);
        }

        points.push({ week: i, ideal: idealWeight, realistic: currentSimulatedWeight });
    }

    // Calculate Viewport Coordinates
    const width = 300;
    const height = 160; // slightly taller
    const padding = 20;

    // Determine Y-Axis Range
    const allValues = points.flatMap(p => [p.ideal, p.realistic]);
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    const valRange = maxVal - minVal || 1;

    // Map to SVG coordinates
    const mappedPoints = points.map(p => ({
        x: (p.week / maxWeeks) * width,
        yIdeal: padding + ((maxVal - p.ideal) / valRange) * (height - 2 * padding),
        yRealistic: padding + ((maxVal - p.realistic) / valRange) * (height - 2 * padding),
        ...p
    }));

    return {
        points: mappedPoints,
        start: mappedPoints[0],
        end: mappedPoints[mappedPoints.length - 1],
        weeks: maxWeeks
    };
  }, [currentWeight, targetWeight, weeklyRate]);

  const finalDate = new Date();
  if (chartData) {
      finalDate.setDate(finalDate.getDate() + (chartData.weeks * 7));
  }
  
  // SVG Paths
  const idealPath = chartData?.points.map((p, i) => 
      (i === 0 ? 'M' : 'L') + ` ${p.x},${p.yIdeal}`
  ).join(' ') || '';

  const realisticPath = chartData?.points.map((p, i) => 
      (i === 0 ? 'M' : 'L') + ` ${p.x},${p.yRealistic}`
  ).join(' ') || '';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-surface-light dark:bg-surface-dark animate-in slide-in-from-bottom duration-300">
       <style>{`
         @keyframes drawLine {
           from { stroke-dashoffset: 1; }
           to { stroke-dashoffset: 0; }
         }
         .animate-draw {
           animation: drawLine 2s ease-out forwards;
         }
         .animate-fade-in {
           animation: fadeIn 0.5s ease-out 1.5s forwards;
           opacity: 0;
         }
         @keyframes fadeIn {
            to { opacity: 1; }
         }
       `}</style>
       
       <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
           <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="size-6 text-slate-600 dark:text-slate-300" />
           </button>
           <h2 className="font-bold text-lg text-slate-900 dark:text-white">Πρόβλεψη Στόχου</h2>
           <div className="w-10" />
       </div>

       <div className="flex-1 overflow-y-auto p-6 pb-24">
           {/* Header Stats */}
           <div className="flex items-center justify-between mb-8">
              <div>
                  <p className="text-xs font-bold uppercase text-slate-500 mb-1">Εκτιμώμενη ημερομηνία</p>
                  <div className="flex items-center gap-2">
                     <Calendar className="size-5 text-peach" />
                     <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {finalDate.toLocaleString('el-GR', { month: 'long', day: 'numeric', year: 'numeric' })}
                     </span>
                  </div>
              </div>
           </div>

           {/* Projection Chart */}
           <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm flex items-center gap-2">
                 <TrendingUp className="size-4 text-peach" /> Πορεία Βάρους
              </h3>
              <div className="h-48 w-full relative">
                  {chartData ? (
                      <svg width="100%" height="100%" viewBox="0 0 300 160" className="overflow-visible">
                         {/* Grid Lines */}
                         <line x1="0" y1="20" x2="300" y2="20" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />
                         <line x1="0" y1="80" x2="300" y2="80" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />
                         <line x1="0" y1="140" x2="300" y2="140" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />
                         
                         {/* Ideal Line */}
                         <path 
                            d={idealPath}
                            fill="none" 
                            stroke="currentColor" 
                            className="text-slate-300 dark:text-slate-600"
                            strokeWidth="2" 
                            strokeLinecap="round"
                            strokeDasharray="4 4" 
                         />
                         
                         {/* Realistic Line */}
                         <path 
                            d={realisticPath}
                            fill="none" 
                            stroke="#FFC89A" 
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pathLength="1"
                            strokeDasharray="1"
                            strokeDashoffset="1"
                            className="animate-draw"
                         />
                         
                         {/* Dots (Animated fade in) */}
                         <g className="animate-fade-in">
                            {/* Start Dot */}
                            <circle cx={chartData.start.x} cy={chartData.start.yRealistic} r="4" className="fill-slate-400 stroke-white dark:stroke-slate-900 stroke-2" />
                            
                            {/* End Dot */}
                            <circle cx={chartData.end.x} cy={chartData.end.yRealistic} r="5" className="fill-peach stroke-white dark:stroke-slate-900 stroke-2" />
                         </g>
                      </svg>
                  ) : (
                      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                          Δεν επαρκούν τα δεδομένα.
                      </div>
                  )}
              </div>
              {/* Labels under chart */}
              {chartData && (
                 <div className="flex justify-between items-center mt-4 animate-fade-in">
                     <div className="text-left">
                        <span className="block text-[10px] font-bold text-slate-400">Αρχή</span>
                        <span className="block text-xs font-bold text-slate-600 dark:text-slate-300">{currentWeight} kg</span>
                     </div>
                     <div className="text-right">
                        <span className="block text-[10px] font-bold text-slate-400">Στόχος</span>
                        <span className="block text-xs font-bold text-peach">{targetWeight} kg</span>
                     </div>
                 </div>
              )}
              <p className="text-[10px] text-slate-400 text-center mt-4">
                  *Η διακεκομμένη γραμμή δείχνει την ιδανική πορεία. Η συνεχής γραμμή είναι μια ρεαλιστική εκτίμηση με τα φυσιολογικά σκαμπανεβάσματα.
              </p>
           </div>

           {/* Explanations */}
           <div className="space-y-4">
               <h3 className="font-bold text-lg text-slate-900 dark:text-white">Πώς λειτουργεί ο υπολογισμός;</h3>
               
               <div className="flex gap-4 items-start">
                   <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shrink-0">
                       <Calculator className="size-6" />
                   </div>
                   <div>
                       <h4 className="font-bold text-sm text-slate-900 dark:text-white">Μαθηματικά, όχι μαγεία</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                           Για να χάσεις 1 κιλό λίπους, πρέπει να δημιουργήσεις ένα έλλειμμα περίπου 7.700 θερμίδων. 
                           Με τον στόχο που έθεσες ({Math.abs(weeklyRate)}kg/εβδομάδα), δημιουργούμε ένα ημερήσιο έλλειμμα.
                       </p>
                   </div>
               </div>
               
               <div className="flex gap-4 items-start">
                  <div className="p-3 rounded-2xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 shrink-0">
                      <Scale className="size-6" />
                  </div>
                  <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Η πραγματικότητα</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          Το σώμα δεν είναι ρομπότ. Θα υπάρχουν εβδομάδες που θα χάνεις πιο γρήγορα και άλλες που θα μένεις στάσιμη, όπως δείχνει η γραμμή.
                      </p>
                  </div>
               </div>
           </div>

       </div>
       
       <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button onClick={onClose} className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl">
              Κατάλαβα
          </button>
       </div>
    </div>
  );
};

const GoalWizard: React.FC<{ 
    currentProfile: UserProfile, 
    currentGoal: Goal, 
    onClose: () => void, 
    onSave: (p: UserProfile, g: Goal) => void 
}> = ({ currentProfile, currentGoal, onClose, onSave }) => {
    const [step, setStep] = useState(1);
    const [profile, setProfile] = useState(currentProfile);
    const [goalType, setGoalType] = useState<GoalType>(currentGoal.type);
    const [targetW, setTargetW] = useState(currentGoal.targetWeight || currentProfile.startWeight);

    const handleNext = () => {
        if (step === 3) {
            // Finalize
            const tdee = calculateTDEE(profile);
            let adjustment = 0;
            let weeklyRate = 0;

            if (goalType === 'weight_loss') { adjustment = -500; weeklyRate = -0.5; }
            if (goalType === 'muscle_gain') { adjustment = 250; weeklyRate = 0.2; }
            
            onSave(profile, {
                type: goalType,
                targetWeight: targetW,
                weeklyRate,
                targetCalories: tdee + adjustment
            });
        } else {
            setStep(s => s + 1);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-surface-light dark:bg-surface-dark flex flex-col animate-in slide-in-from-bottom">
            <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <button onClick={onClose}><X className="size-6" /></button>
                <span className="font-bold">Ρύθμιση Στόχου ({step}/3)</span>
                <div className="w-6" />
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Ποιος είναι ο κύριος στόχος σου;</h3>
                        <div className="space-y-3">
                            {[
                                { id: 'weight_loss', label: 'Απώλεια βάρους' },
                                { id: 'maintenance', label: 'Διατήρηση' },
                                { id: 'muscle_gain', label: 'Αύξηση μυϊκής μάζας' },
                                { id: 'healthy_eating', label: 'Πιο υγιεινές επιλογές' }
                            ].map((opt) => (
                                <button 
                                  key={opt.id}
                                  onClick={() => setGoalType(opt.id as GoalType)}
                                  className={`w-full p-5 text-left rounded-2xl border-2 transition-all ${goalType === opt.id ? 'border-peach bg-orange-50 dark:bg-orange-900/20' : 'border-transparent bg-slate-100 dark:bg-slate-800'}`}
                                >
                                    <span className="font-bold text-slate-900 dark:text-white">{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Τα στοιχεία σου</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500">Ηλικία</label>
                                <input type="number" value={profile.age} onChange={e => setProfile({...profile, age: +e.target.value})} className="w-full p-4 rounded-xl bg-slate-100 dark:bg-slate-800 mt-1" />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500">Ύψος (cm)</label>
                                <input type="number" value={profile.height} onChange={e => setProfile({...profile, height: +e.target.value})} className="w-full p-4 rounded-xl bg-slate-100 dark:bg-slate-800 mt-1" />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500">Τωρινό Βάρος (kg)</label>
                                <input type="number" value={profile.startWeight} onChange={e => setProfile({...profile, startWeight: +e.target.value})} className="w-full p-4 rounded-xl bg-slate-100 dark:bg-slate-800 mt-1" />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500">Δραστηριότητα</label>
                                <select value={profile.activity} onChange={e => setProfile({...profile, activity: e.target.value as ActivityLevel})} className="w-full p-4 rounded-xl bg-slate-100 dark:bg-slate-800 mt-1">
                                    <option value="sedentary">Καθιστική ζωή</option>
                                    <option value="light">Ελαφριά δραστηριότητα</option>
                                    <option value="moderate">Μέτρια δραστηριότητα</option>
                                    <option value="high">Έντονη δραστηριότητα</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6 animate-in fade-in">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Ο Στόχος σου</h3>
                        <div>
                             <label className="text-xs font-bold uppercase text-slate-500">Επιθυμητό Βάρος (kg)</label>
                             <div className="flex items-center justify-center gap-4 mt-2">
                                 <button onClick={() => setTargetW(w => Math.max(0, Number((w - 0.5).toFixed(1))))} className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"><TrendingUp className="rotate-180 size-6" /></button>
                                 <input 
                                    type="number" 
                                    value={targetW} 
                                    onChange={(e) => setTargetW(parseFloat(e.target.value) || 0)}
                                    className="w-32 text-center bg-transparent text-4xl font-extrabold text-slate-900 dark:text-white outline-none border-none focus:ring-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                 />
                                 <button onClick={() => setTargetW(w => Math.max(0, Number((w + 0.5).toFixed(1))))} className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"><TrendingUp className="size-6" /></button>
                             </div>
                        </div>
                        
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-sm text-blue-800 dark:text-blue-200">
                             <p>Με βάση τα στοιχεία σου, θα υπολογίσουμε τις θερμίδες σου για {goalType === 'weight_loss' ? 'απώλεια ~0.5kg την εβδομάδα' : 'συντήρηση'}.</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                <button onClick={handleNext} className="w-full py-4 bg-peach text-slate-900 font-bold rounded-2xl shadow-lg">
                    {step === 3 ? 'Αποθήκευση' : 'Επόμενο'}
                </button>
            </div>
        </div>
    );
};

const WeightLogModal: React.FC<{ onClose: () => void, onSave: (w: WeightEntry) => void }> = ({ onClose, onSave }) => {
    const [weight, setWeight] = useState<string>('');
    
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-md bg-surface-light dark:bg-surface-dark rounded-t-3xl p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Καταγραφή Βάρους</h3>
                    <button onClick={onClose}><X className="size-6 text-slate-500" /></button>
                </div>

                <div className="mb-6">
                    <label className="text-xs font-bold uppercase text-slate-500">Βάρος (kg)</label>
                    <input 
                       type="number" 
                       autoFocus
                       value={weight} 
                       onChange={e => setWeight(e.target.value)} 
                       className="w-full p-4 text-3xl font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 mt-2 focus:ring-2 focus:ring-peach outline-none" 
                       placeholder="0.0"
                    />
                </div>
                
                <button 
                    onClick={() => {
                        if(weight) onSave({ id: Date.now().toString(), date: new Date(), weight: parseFloat(weight) });
                    }}
                    disabled={!weight}
                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl disabled:opacity-50"
                >
                    Αποθήκευση
                </button>
            </div>
        </div>
    );
};
