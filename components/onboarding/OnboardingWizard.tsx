
import React, { useState, useMemo } from 'react';
import { 
  OnboardingUser, 
  PersonalDetails, 
  BehavioralAnswers, 
  BehavioralProfile, 
  NutritionAnswers, 
  NutritionProfile, 
  GoalProjection 
} from '../../types';
import { StepPersonalDetails } from './StepPersonalDetails';
import { StepBehaviorProfile } from './StepBehaviorProfile';
import { StepNutritionProfile } from './StepNutritionProfile';
import { StepCreateAccount } from './StepCreateAccount';
import toast from 'react-hot-toast';

interface OnboardingWizardProps {
  onOnboardingComplete: (user: OnboardingUser) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onOnboardingComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<Partial<OnboardingUser>>({});

  const totalSteps = 4;

  // Handlers for each step to update state and move forward
  const handlePersonalDetailsNext = (details: PersonalDetails, projection: GoalProjection) => {
    setOnboardingData(prev => ({ 
        ...prev, 
        personalDetails: details,
        goalProjection: projection 
    }));
    setCurrentStep(2);
  };

  const handleBehavioralNext = (answers: BehavioralAnswers, profile: BehavioralProfile) => {
    setOnboardingData(prev => ({ 
        ...prev, 
        behavioralAnswers: answers, 
        behavioralProfile: profile 
    }));
    setCurrentStep(3);
  };

  const handleNutritionNext = (answers: NutritionAnswers, profile: NutritionProfile, updatedProjection: GoalProjection) => {
    setOnboardingData(prev => ({ 
        ...prev, 
        nutritionAnswers: answers, 
        nutritionProfile: profile,
        goalProjection: updatedProjection // Update projection with the refined timeline
    }));
    setCurrentStep(4);
  };

  const handleAccountComplete = (username: string, email: string, password: string) => {
    // Ensure we have all necessary data
    if (!onboardingData.personalDetails || !onboardingData.goalProjection) {
        toast.error("Λείπουν δεδομένα. Παρακαλώ ξεκίνα από την αρχή.");
        setCurrentStep(1);
        return;
    }

    const finalUser: OnboardingUser = {
        id: Date.now().toString(),
        username,
        email,
        password, 
        personalDetails: onboardingData.personalDetails,
        behavioralAnswers: onboardingData.behavioralAnswers || { q1:0, q2:0, q3:0, q4:0, q5:0 },
        behavioralProfile: onboardingData.behavioralProfile || null,
        nutritionAnswers: onboardingData.nutritionAnswers || { q1:0, q2:0, q3:0, q4:0, q5:0 },
        nutritionProfile: onboardingData.nutritionProfile || null,
        goalProjection: onboardingData.goalProjection
    };
    
    // --- Save to LocalStorage ---
    try {
        // 1. Save as current user
        localStorage.setItem('noomProject.currentUser', JSON.stringify(finalUser));

        // 2. Append to users array
        const existingUsersStr = localStorage.getItem('noomProject.users');
        const existingUsers: OnboardingUser[] = existingUsersStr ? JSON.parse(existingUsersStr) : [];
        const updatedUsers = [...existingUsers, finalUser];
        localStorage.setItem('noomProject.users', JSON.stringify(updatedUsers));

        toast.success(`Καλωσήρθες, ${username}!`);
        onOnboardingComplete(finalUser);

    } catch (e) {
        console.error("Failed to save user", e);
        toast.error("Υπήρξε πρόβλημα με την αποθήκευση.");
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  // Calculate Behavior Score for Step 3 context
  const behaviorScore = useMemo(() => {
      if (!onboardingData.behavioralAnswers) return 0;
      return Object.values(onboardingData.behavioralAnswers).reduce((a, b) => a + b, 0);
  }, [onboardingData.behavioralAnswers]);

  // Render Step Titles
  const getStepTitle = () => {
      switch(currentStep) {
          case 1: return "Προσωπικά στοιχεία";
          case 2: return "Ψυχολογικό προφίλ";
          case 3: return "Διατροφικές συνήθειες";
          case 4: return "Δημιουργία λογαριασμού";
          default: return "";
      }
  };

  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark flex flex-col">
      {/* Wizard Header */}
      <div className="sticky top-0 z-10 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 px-6 py-4">
         <div className="flex items-center justify-between mb-2">
             <span className="text-xs font-bold uppercase tracking-wide text-peach-dark">
                 Βήμα {currentStep} από {totalSteps}
             </span>
             <span className="text-xs font-medium text-slate-400">
                 {Math.round(((currentStep - 1) / totalSteps) * 100)}%
             </span>
         </div>
         
         {/* Progress Bar */}
         <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
             <div 
                className="h-full bg-peach rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((currentStep) / totalSteps) * 100}%` }}
             />
         </div>
         
         <h1 className="text-sm font-bold text-slate-900 dark:text-white transition-all">
             {getStepTitle()}
         </h1>
      </div>

      {/* Step Content */}
      <div className="flex-1 max-w-lg mx-auto w-full">
          {currentStep === 1 && (
              <StepPersonalDetails 
                 initialData={onboardingData.personalDetails}
                 onNext={handlePersonalDetailsNext} 
              />
          )}
          {currentStep === 2 && (
              <StepBehaviorProfile 
                 initialAnswers={onboardingData.behavioralAnswers}
                 onNext={handleBehavioralNext}
                 onBack={handleBack}
              />
          )}
          {currentStep === 3 && (
              <StepNutritionProfile 
                 initialAnswers={onboardingData.nutritionAnswers}
                 behaviorScore={behaviorScore}
                 currentProjection={onboardingData.goalProjection}
                 onNext={handleNutritionNext}
                 onBack={handleBack}
              />
          )}
          {currentStep === 4 && (
              <StepCreateAccount 
                 onComplete={handleAccountComplete}
                 onBack={handleBack}
              />
          )}
      </div>
    </div>
  );
};
