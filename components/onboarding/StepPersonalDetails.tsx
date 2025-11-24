
import React, { useState, useMemo, useEffect } from 'react';
import { PersonalDetails, GoalProjection, ActivityLevel, Gender } from '../../types';
import { ArrowRight, ArrowLeft, Info, Check, Calendar } from 'lucide-react';
import { PandaAvatar } from './PandaAvatar';

interface StepPersonalDetailsProps {
  initialData?: Partial<PersonalDetails>;
  onNext: (data: PersonalDetails, projection: GoalProjection) => void;
}

const AGE_RANGES = [
  { label: '20s', value: 25 },
  { label: '30s', value: 35 },
  { label: '40s', value: 45 },
  { label: '50s', value: 55 },
  { label: '60s', value: 65 },
];

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: 'Καθιστική ζωή', desc: 'Γραφείο, ελάχιστη άσκηση' },
  { value: 'light', label: 'Ελαφριά', desc: '1-2 φορές/εβδομάδα' },
  { value: 'moderate', label: 'Μέτρια', desc: '3-4 φορές/εβδομάδα' },
  { value: 'high', label: 'Υψηλή', desc: '5+ φορές/εβδομάδα' },
];

export const StepPersonalDetails: React.FC<StepPersonalDetailsProps> = ({ initialData, onNext }) => {
  // Internal Step State (0: Age, 1: Gender, 2: Height, 3: Activity, 4: Current Weight, 5: Target Weight, 6: Projection)
  const [subStep, setSubStep] = useState(0);

  // Form State
  const [age, setAge] = useState<number | ''>(initialData?.age || '');
  const [gender, setGender] = useState<Gender>(initialData?.gender || 'female');
  const [activity, setActivity] = useState<ActivityLevel>(initialData?.activityLevel || 'sedentary');
  const [height, setHeight] = useState<number | ''>(initialData?.heightCm || '');
  const [currentWeight, setCurrentWeight] = useState<number | ''>(initialData?.currentWeightKg || '');
  const [targetWeight, setTargetWeight] = useState<number | ''>(initialData?.targetWeightKg || '');

  // Validation Helpers
  const isAgeValid = age !== '' && age > 10 && age < 120;
  const isHeightValid = height !== '' && height > 50 && height < 250;
  const isCurrentWeightValid = currentWeight !== '' && currentWeight > 20 && currentWeight < 300;
  const isTargetWeightValid = targetWeight !== '' && targetWeight > 20 && targetWeight < 300;

  // Calculation of Projection
  const projection = useMemo<GoalProjection | null>(() => {
    if (!isAgeValid || !isHeightValid || !isCurrentWeightValid || !isTargetWeightValid) return null;

    const cWeight = Number(currentWeight);
    const tWeight = Number(targetWeight);
    const weightToLose = cWeight - tWeight;
    
    // Maintenance / Gain scenario
    if (weightToLose <= 0) {
        return {
            initialGoalDate: new Date().toISOString(),
            finalGoalDate: new Date().toISOString(),
            weeksToGoalInitial: 0,
            weeksToGoalAdjusted: 0,
            appCurvePoints: [
                { month: 0, weight: cWeight },
                { month: 6, weight: tWeight }
            ],
            strictDietCurvePoints: [
                { month: 0, weight: cWeight },
                { month: 6, weight: tWeight }
            ]
        };
    }

    // Weight Loss Scenario
    const weeklyRate = 0.5; // Conservative 0.5kg/week
    const weeksToGoal = Math.max(4, weightToLose / weeklyRate);
    const monthsToGoal = Math.ceil(weeksToGoal / 4.33); 
    
    const today = new Date();
    const goalDate = new Date(today);
    goalDate.setDate(today.getDate() + (weeksToGoal * 7));

    const appPoints = [];
    const strictPoints = [];
    const totalMonths = Math.max(monthsToGoal, 3); 

    for (let m = 0; m <= totalMonths; m++) {
        const progress = Math.min(m / monthsToGoal, 1);
        const appWeight = cWeight - (weightToLose * progress);
        appPoints.push({ month: m, weight: parseFloat(appWeight.toFixed(1)) });

        let strictWeight;
        if (m === 0) {
            strictWeight = cWeight;
        } else if (m <= monthsToGoal * 0.3) {
            strictWeight = cWeight - (weightToLose * 0.6 * (m / (monthsToGoal * 0.3)));
        } else if (m <= monthsToGoal * 0.6) {
            strictWeight = cWeight - (weightToLose * 0.6) + (weightToLose * 0.2 * ((m - monthsToGoal * 0.3) / (monthsToGoal * 0.3)));
        } else {
            strictWeight = cWeight - (weightToLose * 0.4); 
        }
        strictPoints.push({ month: m, weight: parseFloat(strictWeight.toFixed(1)) });
    }

    return {
        initialGoalDate: goalDate.toISOString(),
        finalGoalDate: goalDate.toISOString(),
        weeksToGoalInitial: Math.round(weeksToGoal),
        weeksToGoalAdjusted: Math.round(weeksToGoal),
        appCurvePoints: appPoints,
        strictDietCurvePoints: strictPoints
    };
  }, [age, height, currentWeight, targetWeight, isAgeValid, isHeightValid, isCurrentWeightValid, isTargetWeightValid]);

  const handleNext = () => {
    if (subStep === 6 && projection) {
       const details: PersonalDetails = {
            age: Number(age),
            gender,
            activityLevel: activity,
            heightCm: Number(height),
            currentWeightKg: Number(currentWeight),
            targetWeightKg: Number(targetWeight)
        };
        onNext(details, projection);
    } else {
       setSubStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (subStep > 0) setSubStep(prev => prev - 1);
  };

  // --- Render Sub-Steps ---

  const renderAgeStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="age" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Πόσο χρονών είσαι;</h2>
            <p className="text-slate-500 dark:text-slate-400">Για να υπολογίσουμε σωστά τον μεταβολισμό σου.</p>
        </div>

        <div className="space-y-4">
            <div className="relative max-w-xs mx-auto">
                <input 
                    type="number" 
                    value={age} 
                    onChange={e => setAge(e.target.value ? parseInt(e.target.value) : '')}
                    placeholder="Ηλικία"
                    className="w-full p-4 text-center text-3xl font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent focus:border-peach outline-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-300"
                    autoFocus
                />
                <span className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 font-medium">ετών</span>
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
                {AGE_RANGES.map((range) => (
                    <button
                        key={range.label}
                        onClick={() => setAge(range.value)}
                        className={`px-4 py-2 rounded-full text-sm font-bold border-2 transition-all active:scale-95
                            ${typeof age === 'number' && age >= range.value - 5 && age <= range.value + 4
                                ? 'bg-peach border-peach text-slate-900' 
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-peach hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        {range.label}
                    </button>
                ))}
            </div>
        </div>
    </div>
  );

  const renderGenderStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="gender" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ποιο είναι το φύλο σου;</h2>
            <p className="text-slate-500 dark:text-slate-400">Οι διατροφικές ανάγκες διαφέρουν βιολογικά.</p>
        </div>

        <div className="space-y-3">
            {[
                { val: 'female', label: 'Γυναίκα' },
                { val: 'male', label: 'Άντρας' },
                { val: 'other', label: 'Άλλο' },
                { val: 'prefer_not_to_say', label: 'Δεν απαντώ' }
            ].map((opt) => (
                <button
                    key={opt.val}
                    onClick={() => setGender(opt.val as Gender)}
                    className={`w-full p-5 rounded-2xl border-2 text-left flex items-center justify-between transition-all active:scale-[0.99]
                        ${gender === opt.val 
                            ? 'border-peach bg-orange-50 dark:bg-orange-900/20 shadow-sm' 
                            : 'border-transparent bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                >
                    <span className={`font-bold text-lg ${gender === opt.val ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                        {opt.label}
                    </span>
                    {gender === opt.val && <div className="bg-peach text-slate-900 p-1 rounded-full"><Check className="size-4" /></div>}
                </button>
            ))}
        </div>
    </div>
  );

  const renderHeightStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="height" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ποιο είναι το ύψος σου;</h2>
        </div>

        <div className="relative max-w-xs mx-auto">
            <input 
                type="number" 
                value={height} 
                onChange={e => setHeight(e.target.value ? parseInt(e.target.value) : '')}
                placeholder="165"
                className="w-full p-4 text-center text-3xl font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent focus:border-peach outline-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-300"
                autoFocus
            />
            <span className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-400 font-medium">cm</span>
        </div>
    </div>
  );

  const renderActivityStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="activity" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Πόσο κινείσαι καθημερινά;</h2>
            <p className="text-slate-500 dark:text-slate-400">Χωρίς να υπολογίζουμε την προπόνηση.</p>
        </div>

        <div className="space-y-3">
            {ACTIVITY_OPTIONS.map((opt) => (
                <button
                    key={opt.value}
                    onClick={() => setActivity(opt.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all active:scale-[0.99]
                        ${activity === opt.value 
                            ? 'border-peach bg-orange-50 dark:bg-orange-900/20 shadow-sm' 
                            : 'border-transparent bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                >
                    <div className="flex items-center justify-between">
                        <span className={`font-bold text-base ${activity === opt.value ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                            {opt.label}
                        </span>
                        {activity === opt.value && <div className="bg-peach text-slate-900 p-1 rounded-full"><Check className="size-3" /></div>}
                    </div>
                    <p className={`text-xs mt-1 ${activity === opt.value ? 'text-slate-600 dark:text-slate-300' : 'text-slate-500'}`}>
                        {opt.desc}
                    </p>
                </button>
            ))}
        </div>
    </div>
  );

  const renderCurrentWeightStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="weight" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ποιο είναι το βάρος σου τώρα;</h2>
            <p className="text-slate-500 dark:text-slate-400">Είναι απλώς ένα νούμερο εκκίνησης.</p>
        </div>

        <div className="relative max-w-xs mx-auto">
            <input 
                type="number" 
                value={currentWeight} 
                onChange={e => setCurrentWeight(e.target.value ? parseFloat(e.target.value) : '')}
                placeholder="0.0"
                className="w-full p-4 text-center text-3xl font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent focus:border-peach outline-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-300"
                autoFocus
            />
            <span className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-400 font-medium">kg</span>
        </div>
    </div>
  );

  const renderTargetWeightStep = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-300 w-full">
        <div className="text-center">
            <div className="w-full flex justify-center">
                <PandaAvatar pose="target" className="h-56 w-56 mb-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ποιος είναι ο στόχος σου;</h2>
            <p className="text-slate-500 dark:text-slate-400">Πού θα ένιωθες πιο άνετα;</p>
        </div>

        <div className="relative max-w-xs mx-auto">
            <input 
                type="number" 
                value={targetWeight} 
                onChange={e => setTargetWeight(e.target.value ? parseFloat(e.target.value) : '')}
                placeholder="0.0"
                className="w-full p-4 text-center text-3xl font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-transparent focus:border-peach outline-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-300"
                autoFocus
            />
            <span className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-400 font-medium">kg</span>
        </div>
    </div>
  );

  const renderProjectionStep = () => {
    const targetDate = projection ? new Date(projection.finalGoalDate) : new Date();
    const month = targetDate.toLocaleDateString('el-GR', { month: 'long' });
    const year = targetDate.getFullYear();

    return (
        <div className="animate-in fade-in slide-in-from-right duration-300 w-full">
            <div className="text-center mb-6">
                <div className="w-full flex justify-center">
                    <PandaAvatar pose="projection" className="h-40 w-40 mb-6" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Το πλάνο σου</h2>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                    Με βάση τα στοιχεία σου, αυτό είναι ένα υγιές και ρεαλιστικό χρονοδιάγραμμα.
                </p>
            </div>

            {projection && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="h-40 w-full relative mb-6">
                    <GraphView projection={projection} />
                </div>

                {/* Date Mention */}
                <div className="text-center mb-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Εκτιμωμενος Στοχος</p>
                    <div className="flex items-center justify-center gap-2">
                        <Calendar className="size-5 text-peach" />
                        <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                            {month} {year}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-6 text-xs font-bold mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-peach"></div>
                        <span className="text-slate-700 dark:text-slate-300">Εφαρμογή</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400/50 dashed-border-simulate"></div>
                        <span className="text-slate-400">Αυστηρή δίαιτα</span>
                    </div>
                </div>

                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-xs text-blue-800 dark:text-blue-200 flex gap-2 items-start">
                    <Info className="size-4 shrink-0 mt-0.5" />
                    <p>
                        Η μέθοδός μας στοχεύει σε σταθερή αλλαγή συνηθειών για να αποφύγεις την επαναπρόσληψη βάρους (yo-yo effect).
                    </p>
                </div>
            </div>
            )}
        </div>
    );
  };

  // Main Render
  return (
    <div className="flex flex-col h-full p-6 overflow-y-auto pb-32 relative">
      
      {/* Dynamic Content - Start aligned with top padding */}
      <div className="flex-1 max-w-sm mx-auto w-full flex flex-col items-center justify-start pt-6">
          {subStep === 0 && renderAgeStep()}
          {subStep === 1 && renderGenderStep()}
          {subStep === 2 && renderHeightStep()}
          {subStep === 3 && renderActivityStep()}
          {subStep === 4 && renderCurrentWeightStep()}
          {subStep === 5 && renderTargetWeightStep()}
          {subStep === 6 && renderProjectionStep()}
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 z-10 flex gap-3">
          {subStep > 0 && (
              <button 
                onClick={handleBack}
                className="p-4 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
              >
                <ArrowLeft className="size-6" />
              </button>
          )}
          
          <button 
            onClick={handleNext}
            disabled={
                (subStep === 0 && !isAgeValid) ||
                (subStep === 2 && !isHeightValid) ||
                (subStep === 4 && !isCurrentWeightValid) ||
                (subStep === 5 && !isTargetWeightValid)
            }
            className="flex-1 py-4 bg-peach text-slate-900 font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {subStep === 6 ? 'Συνέχεια' : 'Επόμενο'} <ArrowRight className="size-5" />
          </button>
      </div>
    </div>
  );
};

// Helper component to render the SVG graph with animations
const GraphView: React.FC<{ projection: GoalProjection }> = ({ projection }) => {
    const { appCurvePoints, strictDietCurvePoints } = projection;
    const width = 300;
    const height = 150;
    const padding = 20;

    // Determine min/max for scaling
    const allWeights = [...appCurvePoints, ...strictDietCurvePoints].map(p => p.weight);
    const maxWeight = Math.max(...allWeights);
    const minWeight = Math.min(...allWeights);
    const maxMonth = Math.max(...appCurvePoints.map(p => p.month));

    const getX = (month: number) => (month / maxMonth) * (width - 2 * padding) + padding;
    const getY = (weight: number) => height - padding - ((weight - minWeight) / (maxWeight - minWeight)) * (height - 2 * padding);

    // Build SVG Paths
    const buildPath = (points: { month: number, weight: number }[]) => {
        return points.map((p, i) => 
            (i === 0 ? 'M' : 'L') + ` ${getX(p.month)},${getY(p.weight)}`
        ).join(' ');
    };

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            <style>
                {`
                    @keyframes draw {
                        from { stroke-dashoffset: 1000; }
                        to { stroke-dashoffset: 0; }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: scale(0); }
                        to { opacity: 1; transform: scale(1); }
                    }
                    @keyframes fadeLine {
                        from { opacity: 0; }
                        to { opacity: 0.6; }
                    }
                    .path-anim {
                        stroke-dasharray: 1000;
                        stroke-dashoffset: 1000;
                        animation: draw 2s ease-out forwards;
                    }
                    .fade-line-anim {
                        opacity: 0;
                        animation: fadeLine 1s ease-out 0.5s forwards;
                    }
                    .dot-anim {
                        transform-box: fill-box;
                        transform-origin: center;
                        opacity: 0;
                        animation: fadeIn 0.5s ease-out 1.8s forwards;
                    }
                `}
            </style>
            {/* Grid */}
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeWidth="1" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeWidth="1" />

            {/* Strict Diet Curve (Red, Dashed) - Fade In Animation */}
            <path 
                d={buildPath(strictDietCurvePoints)} 
                fill="none" 
                stroke="#F87171" 
                strokeWidth="2" 
                strokeDasharray="4 4"
                className="fade-line-anim"
            />

            {/* App Curve (Peach, Solid) - Draw Animation */}
            <path 
                d={buildPath(appCurvePoints)} 
                fill="none" 
                stroke="#FFC89A" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="path-anim"
            />

            {/* End Points - Pop In Animation */}
            <circle 
                cx={getX(appCurvePoints[appCurvePoints.length-1].month)} 
                cy={getY(appCurvePoints[appCurvePoints.length-1].weight)} 
                r="4" 
                fill="#FFC89A" 
                className="dot-anim"
            />
        </svg>
    );
};
