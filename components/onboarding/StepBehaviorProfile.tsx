
import React, { useState, useMemo } from 'react';
import { BehavioralAnswers, BehavioralProfile, BehavioralProfileId } from '../../types';
import { ArrowRight, ArrowLeft, BrainCircuit, Check, Star, Shield, Search } from 'lucide-react';

interface StepBehaviorProfileProps {
  initialAnswers?: BehavioralAnswers;
  onNext: (answers: BehavioralAnswers, profile: BehavioralProfile) => void;
  onBack: () => void;
}

const QUESTIONS = [
  {
    id: 'q1',
    text: 'Όταν ξεκινάς προσπάθεια για απώλεια βάρους, πόσο συχνά βάζεις πολύ αυστηρούς κανόνες (π.χ. «δεν θα ξαναφάω γλυκό ποτέ»);'
  },
  {
    id: 'q2',
    text: 'Πόσο συχνά τρως όταν είσαι αγχωμένος/η, στεναχωρημένος/η ή βαριέσαι, παρόλο που δεν πεινάς πραγματικά;'
  },
  {
    id: 'q3',
    text: 'Πόσο σε βοηθάει όταν κάποιος σου λέει ξεκάθαρα «τι να κάνεις» βήμα–βήμα, αντί να το ανακαλύπτεις μόνος/η σου;'
  },
  {
    id: 'q4',
    text: 'Όταν δεν βλέπεις γρήγορα αποτελέσματα στη ζυγαριά, πόσο συχνά νιώθεις ότι θέλεις να τα παρατήσεις;'
  },
  {
    id: 'q5',
    text: 'Πόσο εύκολα σταματάς να παρατηρήσεις τι νιώθεις και τι σκέφτεσαι γύρω από το φαγητό;'
  }
];

const PROFILES: Record<BehavioralProfileId, Omit<BehavioralProfile, 'id'>> = {
  proof_seeker: {
    title: 'Ο «Αποδειξιολάτρης»',
    description: 'Σου αρέσει η δομή και η ασφάλεια. Θέλεις να ξέρεις ότι υπάρχει ένα σχέδιο που δουλεύει και χρειάζεσαι αποδείξεις ότι βρίσκεσαι στον σωστό δρόμο.',
    nextSteps: 'Θα εστιάσουμε σε ξεκάθαρες, μικρές καθημερινές νίκες και δεδομένα, ώστε να νιώθεις σιγουριά χωρίς να χάνεσαι στην αβεβαιότητα.'
  },
  all_or_nothing: {
    title: 'Ο «Όλα ή Τίποτα»',
    description: 'Τείνεις να είσαι αυστηρός κριτής του εαυτού σου. Όταν όλα πάνε τέλεια, νιώθεις υπέροχα, αλλά ένα μικρό «παραστράτημα» μπορεί να σε κάνει να νιώθεις ότι χάλασαν όλα.',
    nextSteps: 'Θα μάθουμε πώς να συγχωρείς τα μικρά λάθη και να βλέπεις την πρόοδο σαν καμπύλη, όχι σαν ευθεία γραμμή. Η ευελιξία είναι η υπερδύναμή σου.'
  },
  comfort_eater: {
    title: 'Ο «Συναισθηματικός Eater»',
    description: 'Το φαγητό για σένα είναι συχνά καταφύγιο, χαρά ή παρηγοριά. Έχεις ισχυρή σύνδεση μεταξύ συναισθήματος και γεύσης.',
    nextSteps: 'Δεν θα σου στερήσουμε την απόλαυση. Θα μάθουμε όμως να ξεχωρίζουμε τη σωματική από τη συναισθηματική πείνα και να βρίσκουμε κι άλλους τρόπους φροντίδας.'
  },
  curious_learner: {
    title: 'Ο «Παρατηρητικός Μαθητής»',
    description: 'Σου αρέσει να καταλαβαίνεις το «γιατί» πίσω από τις συμπεριφορές σου. Έχεις την ικανότητα να κοιτάς μέσα σου και να μαθαίνεις από το σώμα σου.',
    nextSteps: 'Θα αξιοποιήσουμε αυτή την περιέργεια για να πειραματιστούμε με νέες συνήθειες, χωρίς πίεση, σαν ένα ενδιαφέρον πείραμα.'
  }
};

export const StepBehaviorProfile: React.FC<StepBehaviorProfileProps> = ({ initialAnswers, onNext, onBack }) => {
  const [answers, setAnswers] = useState<BehavioralAnswers>(initialAnswers || { q1: 0, q2: 0, q3: 0, q4: 0, q5: 0 });
  const [showResult, setShowResult] = useState(false);
  const [calculatedProfile, setCalculatedProfile] = useState<BehavioralProfile | null>(null);

  const allAnswered = Object.values(answers).every(val => val > 0);

  const handleAnswer = (qId: keyof BehavioralAnswers, val: number) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const calculateProfile = () => {
    // Scoring Logic
    // q1 + q4 -> all_or_nothing
    // q2 -> comfort_eater
    // q3 -> proof_seeker
    // q5 -> curious_learner

    // We normalize scores to generally be out of 10 for comparison
    const scores = {
      all_or_nothing: answers.q1 + answers.q4, // Max 10
      comfort_eater: answers.q2 * 2,           // Max 10
      proof_seeker: answers.q3 * 2,            // Max 10
      curious_learner: answers.q5 * 2          // Max 10
    };

    // Find max score
    let maxScore = -1;
    let profileId: BehavioralProfileId = 'all_or_nothing'; // Default fallback

    (Object.keys(scores) as BehavioralProfileId[]).forEach((id) => {
      if (scores[id] > maxScore) {
        maxScore = scores[id];
        profileId = id;
      }
    });

    // Special check: if curious_learner score is very low (q5 <= 2), they might be proof_seeker or all_or_nothing
    // The weights above handle this naturally (low score won't win).

    const profileData = PROFILES[profileId];
    setCalculatedProfile({ id: profileId, ...profileData });
    setShowResult(true);
  };

  const handleContinue = () => {
    if (calculatedProfile) {
      onNext(answers, calculatedProfile);
    }
  };

  // --- View: Quiz ---
  if (!showResult) {
    return (
      <div className="flex flex-col h-full p-6 animate-in fade-in slide-in-from-right duration-500 overflow-y-auto pb-32">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Συμπεριφορικό προφίλ</h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Αυτές οι 5 ερωτήσεις μας βοηθούν να καταλάβουμε πώς σκέφτεσαι γύρω από το φαγητό, ώστε να προσαρμόσουμε τα μαθήματα στα μέτρα σου.
          </p>
        </div>

        <div className="space-y-8">
          {QUESTIONS.map((q, idx) => {
            const qKey = q.id as keyof BehavioralAnswers;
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
                   <span>Καθολου</span>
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
              onClick={calculateProfile}
              disabled={!allAnswered}
              className="flex-1 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <BrainCircuit className="size-5" /> Δες το προφίλ μου
            </button>
        </div>
      </div>
    );
  }

  // --- View: Result ---
  const profileIcon = {
    proof_seeker: <Search className="size-12 text-blue-500" />,
    all_or_nothing: <Shield className="size-12 text-red-500" />,
    comfort_eater: <Star className="size-12 text-purple-500" />,
    curious_learner: <BrainCircuit className="size-12 text-green-500" />
  }[calculatedProfile?.id || 'proof_seeker'];

  const profileColor = {
    proof_seeker: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30 text-blue-900 dark:text-blue-100',
    all_or_nothing: 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30 text-red-900 dark:text-red-100',
    comfort_eater: 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-900/30 text-purple-900 dark:text-purple-100',
    curious_learner: 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30 text-green-900 dark:text-green-100',
  }[calculatedProfile?.id || 'proof_seeker'];

  return (
    <div className="flex flex-col h-full p-6 animate-in zoom-in-95 duration-500">
       <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Το προφιλ συμπεριφορας σου</p>
          
          <div className={`p-6 rounded-full ${profileColor.split(' ')[0]} mb-4 animate-bounce-slow`}>
             {profileIcon}
          </div>

          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
             {calculatedProfile?.title}
          </h2>

          <div className={`p-6 rounded-3xl border ${profileColor} text-left`}>
             <p className="text-sm font-medium leading-relaxed mb-4 opacity-90">
                {calculatedProfile?.description}
             </p>
             <div className="pt-4 border-t border-black/10 dark:border-white/10">
                <p className="text-[10px] font-bold uppercase opacity-60 mb-1">Επομενα βηματα</p>
                <p className="text-sm leading-relaxed opacity-90">
                   {calculatedProfile?.nextSteps}
                </p>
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
