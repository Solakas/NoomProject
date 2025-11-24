
import React, { useState, useMemo } from 'react';
import { NutritionAnswers, NutritionProfile, NutritionProfileId, GoalProjection } from '../../types';
import { ArrowRight, ArrowLeft, Utensils, Moon, Carrot, Zap, Clock, Info } from 'lucide-react';

interface StepNutritionProfileProps {
  initialAnswers?: NutritionAnswers;
  behaviorScore: number; // Passed from Step 2 sum
  currentProjection?: GoalProjection | null;
  onNext: (answers: NutritionAnswers, profile: NutritionProfile, updatedProjection: GoalProjection) => void;
  onBack: () => void;
}

const QUESTIONS = [
  {
    id: 'q1',
    text: 'Πόσο συχνά τρως 3–4 σχετικά σταθερά γεύματα τη μέρα (πρωινό, μεσημεριανό, βραδινό, 1–2 σνακ);'
  },
  {
    id: 'q2',
    text: 'Πόσες φορές την εβδομάδα παραγγέλνεις ή τρως έτοιμο φαγητό (delivery, fast food, έτοιμα σνακ);'
  },
  {
    id: 'q3',
    text: 'Πόσο συχνά υπάρχει τουλάχιστον 1 μερίδα λαχανικά ή/και φρούτα σε κάθε κύριο γεύμα σου;'
  },
  {
    id: 'q4',
    text: 'Πόσο συχνά τρως το μεγαλύτερο μέρος των θερμίδων σου το βράδυ ή αργά τη νύχτα;'
  },
  {
    id: 'q5',
    text: 'Πόσο συχνά περιλαμβάνει το γεύμα σου κάποια ξεκάθαρη πηγή πρωτεΐνης (π.χ. κοτόπουλο, ψάρι, όσπρια, αυγά, γιαούρτι, τυρί, τόφου);'
  }
];

const PROFILES: Record<NutritionProfileId, Omit<NutritionProfile, 'id'>> = {
  snacker: {
    title: '«Σνακ όλη μέρα»',
    description: 'Σου αρέσει να τσιμπολογάς μικρά γεύματα όλη μέρα. Αυτό είναι καλό για τον μεταβολισμό, αρκεί να κάνουμε τα σνακ λίγο πιο θρεπτικά και να προσθέσουμε λίγη δομή.'
  },
  evening_eater: {
    title: '«Βραδινός/ή τζογαδόρος θερμίδων»',
    description: 'Τείνεις να τρως ελαφριά όλη μέρα και να πεινάς έντονα το βράδυ. Θα εστιάσουμε στο να «γεμίσουμε» τη μέρα σου ώστε το βράδυ να είναι απόλαυση, όχι ξέσπασμα.'
  },
  carb_lover: {
    title: '«Λάτρης υδατανθράκων με λίγη πρωτεΐνη»',
    description: 'Αγαπάς ψωμί, ζυμαρικά και φρούτα, αλλά συχνά λείπει η πρωτεΐνη που χορταίνει. Θα μάθουμε έξυπνους συνδυασμούς για να νιώθεις πληρότητα για περισσότερη ώρα.'
  },
  balanced_but_chaotic: {
    title: '«Σχετικά ισορροπημένος/η αλλά χωρίς πρόγραμμα»',
    description: 'Τρως υγιεινά, αλλά το πρόγραμμά σου είναι ακανόνιστο. Μικρές ρουτίνες θα σε βοηθήσουν να έχεις σταθερή ενέργεια χωρίς να το σκέφτεσαι συνεχώς.'
  }
};

export const StepNutritionProfile: React.FC<StepNutritionProfileProps> = ({ initialAnswers, behaviorScore, currentProjection, onNext, onBack }) => {
  const [answers, setAnswers] = useState<NutritionAnswers>(initialAnswers || { q1: 0, q2: 0, q3: 0, q4: 0, q5: 0 });
  const [showResult, setShowResult] = useState(false);
  const [calculatedResult, setCalculatedResult] = useState<{ profile: NutritionProfile, projection: GoalProjection } | null>(null);

  const allAnswered = Object.values(answers).every(val => val > 0);

  const handleAnswer = (qId: keyof NutritionAnswers, val: number) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const calculateAndShowResult = () => {
    if (!currentProjection) return;

    // --- 1. Determine Profile ---
    const scores: Record<NutritionProfileId, number> = {
        snacker: (6 - answers.q1) + answers.q2, // Low structure + High delivery
        evening_eater: answers.q4 * 2, // High evening eating is dominant
        carb_lover: (6 - answers.q3) + (6 - answers.q5), // Low veg + Low protein
        balanced_but_chaotic: answers.q5 + (6 - answers.q1) // High protein + Low structure
    };

    let maxScore = -1;
    let profileId: NutritionProfileId = 'balanced_but_chaotic';
    (Object.keys(scores) as NutritionProfileId[]).forEach(id => {
        if (scores[id] > maxScore) {
            maxScore = scores[id];
            profileId = id;
        }
    });

    const profile = { id: profileId, ...PROFILES[profileId] };

    // --- 2. Adjust Goal Projection ---
    // Determine Improvement Factor
    const nutritionScore = Object.values(answers).reduce((a, b) => a + b, 0);
    const totalScore = behaviorScore + nutritionScore; // Behavior (5-25) + Nutrition (5-25) = 10-50

    let improvementPercent = 0;
    // Logic: Lower scores in behavior usually mean user is stricter/anxious, higher mean relaxed.
    // Actually, based on typical quiz logic:
    // Higher answers in behavior (Step 2) usually meant "Very Often" to things like "Giving up" or "Emotional eating".
    // So HIGH score = More room for improvement = Bigger impact of the app.
    
    if (totalScore >= 35) improvementPercent = 18;      // Great potential for optimization
    else if (totalScore >= 20) improvementPercent = 12; // Good potential
    else improvementPercent = 8;                        // Fine tuning

    // Recalculate Projection
    const originalDurationDays = currentProjection.weeksToGoalInitial * 7;
    const adjustedDurationDays = Math.round(originalDurationDays * (1 - improvementPercent / 100));
    const adjustedWeeks = adjustedDurationDays / 7;
    
    const finalGoalDate = new Date();
    finalGoalDate.setDate(finalGoalDate.getDate() + adjustedDurationDays);

    // Adjust curve points to compress them in time (simulate reaching goal faster)
    // We keep the weights but "shift" the months slightly to visually represent faster progress
    const updatedAppCurve = currentProjection.appCurvePoints.map(p => ({
        ...p,
        month: p.month * (1 - improvementPercent / 100)
    }));

    const updatedProjection: GoalProjection = {
        ...currentProjection,
        weeksToGoalAdjusted: adjustedWeeks,
        finalGoalDate: finalGoalDate.toISOString(),
        appCurvePoints: updatedAppCurve
    };

    setCalculatedResult({ profile, projection: updatedProjection });
    setShowResult(true);
  };

  const handleContinue = () => {
    if (calculatedResult) {
        onNext(answers, calculatedResult.profile, calculatedResult.projection);
    }
  };

  // --- Views ---

  if (!showResult) {
    return (
      <div className="flex flex-col h-full p-6 animate-in fade-in slide-in-from-right duration-500 overflow-y-auto pb-32">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Διατροφικό προφίλ</h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Κατανοώντας τις συνήθειές σου, μπορούμε να προσαρμόσουμε το πλάνο ώστε να δουλεύει για σένα, όχι εναντίον σου. Χωρίς κριτική, μόνο κατανόηση.
          </p>
        </div>

        <div className="space-y-8">
          {QUESTIONS.map((q, idx) => {
            const qKey = q.id as keyof NutritionAnswers;
            const currentVal = answers[qKey];
            
            return (
              <div key={q.id} className="space-y-3">
                <p className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
                  {idx + 1}. {q.text}
                </p>
                <div className="flex justify-between items-center gap-1 bg-slate-50 dark:bg-slate-800/50 p-1 rounded-xl">
                   {[1, 2, 3, 4, 5].map((val) => (
                     <button
                       key={val}
                       onClick={() => handleAnswer(qKey, val)}
                       className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all active:scale-95 
                         ${currentVal === val 
                           ? 'bg-peach text-slate-900 shadow-sm' 
                           : 'text-slate-400 hover:bg-white dark:hover:bg-slate-700'
                         }`}
                     >
                       {val}
                     </button>
                   ))}
                </div>
                <div className="flex justify-between text-[10px] font-medium text-slate-400 px-1 uppercase tracking-wide">
                   <span>Σπανια</span>
                   <span>Πολυ συχνα</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 z-10 flex gap-3">
            <button 
              onClick={onBack}
              className="p-4 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
            >
              <ArrowLeft className="size-6" />
            </button>
            <button 
              onClick={calculateAndShowResult}
              disabled={!allAnswered}
              className="flex-1 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Utensils className="size-5" /> Ανάλυση διατροφής
            </button>
        </div>
      </div>
    );
  }

  // --- Result View ---
  const { profile, projection } = calculatedResult!;
  const dateStr = new Date(projection.finalGoalDate).toLocaleDateString('el-GR', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col h-full p-6 animate-in zoom-in-95 duration-500 overflow-y-auto pb-32">
       
       {/* Profile Card */}
       <div className="flex-1 flex flex-col items-center text-center space-y-6 mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">ΤΟ ΔΙΑΤΡΟΦΙΚΟ ΣΟΥ ΠΡΟΦΙΛ</p>
          
          <div className="p-5 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-300 mb-2 animate-bounce-slow">
             {profile.id === 'evening_eater' ? <Moon className="size-10" /> :
              profile.id === 'carb_lover' ? <Utensils className="size-10" /> :
              profile.id === 'snacker' ? <Clock className="size-10" /> :
              <Zap className="size-10" />
             }
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
             {profile.title}
          </h2>

          <p className="text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300">
             {profile.description}
          </p>
       </div>

       {/* Updated Projection Card */}
       <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-3xl p-6 shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
               <Zap className="size-24" />
           </div>
           
           <div className="relative z-10">
               <div className="flex items-center gap-2 mb-4">
                   <span className="bg-peach text-slate-900 text-[10px] font-bold px-2 py-1 rounded-md uppercase">New Estimate</span>
                   <span className="text-xs opacity-80 line-through">{new Date(currentProjection!.initialGoalDate).toLocaleDateString('el-GR', { month: 'short' })}</span>
               </div>
               
               <h3 className="text-lg font-bold leading-tight mb-1">
                   Φτάνεις τον στόχο σου μέχρι τον <span className="text-peach">{dateStr}</span>
               </h3>
               <p className="text-xs opacity-70 mb-6">
                   Με βάση τα προφίλ σου, μικρές αλλαγές στη δομή και τις συνήθειες θα επιταχύνουν το αποτέλεσμα με φυσικό τρόπο.
               </p>

               <div className="h-32 w-full">
                   <UpdatedGraphView projection={projection} />
               </div>
           </div>
       </div>

       <div className="mt-8">
          <button 
            onClick={handleContinue}
            className="w-full py-4 bg-peach text-slate-900 font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            Συνέχεια <ArrowRight className="size-5" />
          </button>
       </div>
    </div>
  );
};

// Small helper to render the updated graph (Simplified version of Step 1 graph)
const UpdatedGraphView: React.FC<{ projection: GoalProjection }> = ({ projection }) => {
    const points = projection.appCurvePoints;
    if (!points || points.length === 0) return null;

    const width = 300;
    const height = 100;
    const padding = 10;

    const maxW = Math.max(...points.map(p => p.weight));
    const minW = Math.min(...points.map(p => p.weight));
    const maxM = Math.max(...points.map(p => p.month));

    const getX = (m: number) => (m / maxM) * (width - 2 * padding) + padding;
    const getY = (w: number) => height - padding - ((w - minW) / (maxW - minW)) * (height - 2 * padding);

    const pathD = points.map((p, i) => 
        (i === 0 ? 'M' : 'L') + ` ${getX(p.month)},${getY(p.weight)}`
    ).join(' ');

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            {/* Grid Line */}
            <line x1={padding} y1={height/2} x2={width-padding} y2={height/2} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
            
            {/* Curve */}
            <path d={pathD} fill="none" stroke="#FEC89A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            
            {/* End Dot */}
            <circle cx={getX(points[points.length-1].month)} cy={getY(points[points.length-1].weight)} r="4" fill="#FEC89A" />
        </svg>
    );
};
