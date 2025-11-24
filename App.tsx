
import React, { useState, useMemo, useEffect } from 'react';
import { AppMode, NutritionData, FoodEntry, UserProfile, Goal, WeightEntry, RecipeSuggestion, OnboardingUser } from './types';
import { APP_DATA, DAILY_AFFIRMATION, DAILY_LESSON } from './constants';
import { HomeView } from './components/HomeView';
import { LiveSession } from './components/LiveSession';
import { ChatSession } from './components/ChatSession';
import { VisionSession } from './components/VisionSession';
import { RoadmapView } from './components/RoadmapView';
import { LogMealView } from './components/LogMealView';
import { RecipeAssistantView } from './components/RecipeAssistantView';
import { ProgressView } from './components/ProgressView';
import { FoodJournalView } from './components/FoodJournalView';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { Toaster } from 'react-hot-toast';

// Lesson Imports for Sequence Logic
import { ERA1_FOUNDATIONS_COURSES } from './content/lessons/era1-foundations';
import { ERA2_DAILY_LIFE_COURSES } from './content/lessons/era2-daily-life';
import { ERA3_MIND_RELATIONSHIP_COURSES } from './content/lessons/era3-mindset';

// --- CONSTANTS & HELPERS FOR PERSISTENCE ---

const STORAGE_KEYS = {
  PROFILE: 'noomProject.userProfile',
  GOAL: 'noomProject.userGoal',
  WEIGHT: 'noomProject.weightHistory',
  FOOD: 'noomProject.foodHistory',
  LESSON: 'noomProject.lessonState'
};

/**
 * Safely loads state from localStorage.
 * @param key The localStorage key.
 * @param fallback The default value if nothing is stored or error occurs.
 * @param dateFields Array of field names that need to be converted from string to Date objects.
 */
const loadState = <T,>(key: string, fallback: T, dateFields: string[] = []): T => {
  try {
    if (typeof window === 'undefined') return fallback;
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;

    const parsed = JSON.parse(stored);

    // Handle Date conversion for arrays of objects
    if (Array.isArray(parsed) && dateFields.length > 0) {
      return parsed.map((item: any) => {
        const newItem = { ...item };
        dateFields.forEach(field => {
          if (newItem[field]) {
            newItem[field] = new Date(newItem[field]);
          }
        });
        return newItem;
      }) as unknown as T;
    }

    // Handle Date conversion for single objects is not strictly needed for current profile/goal/lesson structure
    // but we do merge with fallback to ensure schema evolution (new fields in fallback are kept)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
       return { ...fallback, ...parsed };
    }

    return parsed;
  } catch (error) {
    console.warn(`Failed to load state for key "${key}":`, error);
    return fallback;
  }
};

// TDEE Calculation Helper
const calculateTDEE = (profile: UserProfile): number => {
  let bmr = 10 * profile.startWeight + 6.25 * profile.height - 5 * profile.age;
  if (profile.gender === 'male') bmr += 5;
  else bmr -= 161; 

  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    high: 1.725
  };

  return Math.round(bmr * (multipliers[profile.activity] || 1.2));
};

// Initial Mock Data (Used ONLY if we strictly skip onboarding via code logic, normally Onboarding fills this)
const INITIAL_PROFILE: UserProfile = {
  age: 30,
  height: 165,
  gender: 'female',
  activity: 'light',
  startWeight: 75
};

const INITIAL_GOAL: Goal = {
  type: 'weight_loss',
  targetWeight: 68,
  weeklyRate: -0.5,
  targetCalories: 1750
};

const INITIAL_WEIGHT_HISTORY: WeightEntry[] = [
  // Empty initially for new users
];

// Flatten all lessons to create a linear sequence
const ALL_LESSONS = [
  ...ERA1_FOUNDATIONS_COURSES.flatMap(c => c.lessons),
  ...ERA2_DAILY_LIFE_COURSES.flatMap(c => c.lessons),
  ...ERA3_MIND_RELATIONSHIP_COURSES.flatMap(c => c.lessons)
];

export default function App() {
  // --- INITIALIZATION & ONBOARDING CHECK ---
  
  // Check if we have a profile saved. If not, we start in ONBOARDING mode.
  const hasSavedProfile = typeof window !== 'undefined' && !!localStorage.getItem(STORAGE_KEYS.PROFILE);
  
  const [mode, setMode] = useState<AppMode>(hasSavedProfile ? AppMode.HOME : AppMode.ONBOARDING);
  
  // 1. Lesson Progress
  const [currentLessonId, setCurrentLessonId] = useState<string>(() => {
     const saved = loadState<{ currentLessonId: string, completedLessonIds: string[] }>(
         STORAGE_KEYS.LESSON, 
         { currentLessonId: ALL_LESSONS[0].lessonId, completedLessonIds: [] }
     );
     const exists = ALL_LESSONS.find(l => l.lessonId === saved.currentLessonId);
     return exists ? saved.currentLessonId : ALL_LESSONS[0].lessonId;
  });

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    const saved = loadState<{ currentLessonId: string, completedLessonIds: string[] }>(
        STORAGE_KEYS.LESSON, 
        { currentLessonId: ALL_LESSONS[0].lessonId, completedLessonIds: [] }
    );
    return saved.completedLessonIds || [];
  });

  const [targetLessonId, setTargetLessonId] = useState<string | null>(null);
  
  // 2. Data State (Food History)
  const [foodHistory, setFoodHistory] = useState<FoodEntry[]>(() => 
    loadState<FoodEntry[]>(STORAGE_KEYS.FOOD, [], ['date'])
  );

  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  
  // 3. User Profile & Goal
  const [userProfile, setUserProfile] = useState<UserProfile>(() => 
    loadState<UserProfile>(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );

  const [userGoal, setUserGoal] = useState<Goal>(() => 
    loadState<Goal>(STORAGE_KEYS.GOAL, INITIAL_GOAL)
  );

  // 4. Weight History
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(() => 
    loadState<WeightEntry[]>(STORAGE_KEYS.WEIGHT, INITIAL_WEIGHT_HISTORY, ['date'])
  );

  // Global Date Selection
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // --- PERSISTENCE EFFECTS ---

  // Save User Profile
  useEffect(() => {
    // Only save if we are NOT in onboarding mode (to avoid saving partial/mock data over real data during init)
    if (mode !== AppMode.ONBOARDING) {
       localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
    }
  }, [userProfile, mode]);

  // Save User Goal
  useEffect(() => {
    if (mode !== AppMode.ONBOARDING) {
       localStorage.setItem(STORAGE_KEYS.GOAL, JSON.stringify(userGoal));
    }
  }, [userGoal, mode]);

  // Save Food History
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOOD, JSON.stringify(foodHistory));
  }, [foodHistory]);

  // Save Weight History
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WEIGHT, JSON.stringify(weightHistory));
  }, [weightHistory]);

  // Save Lesson State
  useEffect(() => {
    const lessonState = { currentLessonId, completedLessonIds };
    localStorage.setItem(STORAGE_KEYS.LESSON, JSON.stringify(lessonState));
  }, [currentLessonId, completedLessonIds]);


  // --- APP LOGIC ---

  // Derived Nutrition Data
  const nutritionData = useMemo<NutritionData>(() => {
    const dailyBurned = foodHistory
      .filter(entry => {
        const d = new Date(entry.date);
        return d.getDate() === selectedDate.getDate() &&
               d.getMonth() === selectedDate.getMonth() &&
               d.getFullYear() === selectedDate.getFullYear();
      })
      .reduce((acc, entry) => acc + entry.totalCalories, 0);
    
    const dailyProtein = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.protein, 0);
      
    const dailyCarbs = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.carbs, 0);
      
    const dailyFat = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.fat, 0);
    
    const dailyTarget = userGoal.targetCalories || APP_DATA.calories.target;

    // Adjust macros dynamically based on calories (Simple split: 30% P / 40% C / 30% F)
    const targetP = Math.round((dailyTarget * 0.30) / 4);
    const targetC = Math.round((dailyTarget * 0.40) / 4);
    const targetF = Math.round((dailyTarget * 0.30) / 9);

    return {
       calories: {
         current: Math.max(0, dailyTarget - dailyBurned),
         target: dailyTarget,
         burned: dailyBurned
       },
       macros: [
         { name: 'Πρωτεΐνη', current: dailyProtein, target: targetP, color: 'teal' },
         { name: 'Υδατ/κες', current: dailyCarbs, target: targetC, color: 'purple' },
         { name: 'Λιπαρά', current: dailyFat, target: targetF, color: 'peach' },
         { name: 'Φ. ίνες', current: 15, target: 25, color: 'green' }, // Mock fiber for now
       ]
    };
  }, [foodHistory, userGoal, selectedDate]);

  // --- HANDLERS ---

  // Onboarding Completion Handler
  const handleOnboardingComplete = (user: OnboardingUser) => {
      // 1. Map Onboarding PersonalDetails -> App UserProfile
      const newProfile: UserProfile = {
          age: user.personalDetails.age,
          height: user.personalDetails.heightCm,
          gender: user.personalDetails.gender,
          activity: user.personalDetails.activityLevel,
          startWeight: user.personalDetails.currentWeightKg
      };

      // 2. Map Onboarding Data -> App Goal
      // Calculate TDEE and subtract 500 for weight loss (standard deficit)
      const tdee = calculateTDEE(newProfile);
      // Adjust based on the goal projection logic (approx 0.5kg/week loss)
      const targetCals = tdee - 500;

      const newGoal: Goal = {
          type: 'weight_loss',
          targetWeight: user.personalDetails.targetWeightKg,
          weeklyRate: -0.5,
          targetCalories: Math.max(1200, Math.round(targetCals)) // Safety floor 1200
      };

      // 3. Initialize Weight History
      const initialWeight: WeightEntry = {
          id: Date.now().toString(),
          date: new Date(),
          weight: user.personalDetails.currentWeightKg
      };

      // 4. Update State
      setUserProfile(newProfile);
      setUserGoal(newGoal);
      setWeightHistory([initialWeight]);
      
      // 5. Navigate Home
      setMode(AppMode.HOME);
  };

  const goHome = () => setMode(AppMode.HOME);

  const handleOpenLessonFromRoadmap = (lessonId: string) => {
    setTargetLessonId(lessonId);
    setMode(AppMode.HOME);
  };

  const handleLessonCompleted = (lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      const newCompleted = [...completedLessonIds, lessonId];
      setCompletedLessonIds(newCompleted);

      if (lessonId === currentLessonId) {
         const currentIndex = ALL_LESSONS.findIndex(l => l.lessonId === lessonId);
         if (currentIndex !== -1 && currentIndex < ALL_LESSONS.length - 1) {
             setCurrentLessonId(ALL_LESSONS[currentIndex + 1].lessonId);
         }
      }
    }
  };

  const handleStartLogMeal = () => {
    setEditingEntry(null);
    setMode(AppMode.LOG_MEAL);
  };

  const handleStartEditMeal = (entry: FoodEntry) => {
    setEditingEntry(entry);
    setMode(AppMode.LOG_MEAL);
  };

  const handleSaveMeal = (entry: FoodEntry) => {
    if (editingEntry) {
      setFoodHistory(prev => prev.map(item => item.id === entry.id ? entry : item));
    } else {
      setFoodHistory(prev => [entry, ...prev]);
    }
    setMode(AppMode.FOOD);
  };

  const handleCancelLog = () => {
     setMode(AppMode.FOOD);
  };
  
  const handleLogRecipe = (recipe: RecipeSuggestion) => {
     const newEntry: FoodEntry = {
         id: Date.now().toString(),
         date: new Date(),
         mealType: 'lunch',
         mealLabel: 'ΜΕΣΗΜΕΡΙΑΝΟ',
         description: `Συνταγή: ${recipe.title}`,
         totalCalories: recipe.caloriesPerServing,
         totalMacros: recipe.macrosPerServing,
         items: [
             {
                 name: recipe.title,
                 amount: '1 μερίδα',
                 calories: recipe.caloriesPerServing,
                 protein: recipe.macrosPerServing.protein,
                 carbs: recipe.macrosPerServing.carbs,
                 fat: recipe.macrosPerServing.fat
             }
         ]
     };
     setEditingEntry(newEntry);
     setMode(AppMode.LOG_MEAL);
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleUpdateGoal = (goal: Goal) => {
    setUserGoal(goal);
  };

  const handleLogWeight = (entry: WeightEntry) => {
    setWeightHistory(prev => [...prev, entry].sort((a, b) => a.date.getTime() - b.date.getTime()));
  };

  // --- RENDER ---

  // 1. Onboarding Mode
  if (mode === AppMode.ONBOARDING) {
      return (
          <>
            <Toaster position="top-center" />
            <OnboardingWizard onOnboardingComplete={handleOnboardingComplete} />
          </>
      );
  }

  // 2. Main App Modes
  return (
    <div className="relative min-h-screen bg-surface-light dark:bg-surface-dark overflow-hidden flex flex-col font-sans text-slate-800 dark:text-slate-100">
      <Toaster position="top-center" />
      
      {(mode === AppMode.HOME) && <Header />}

      <main className="flex-1 overflow-y-auto pb-24 relative">
        {mode === AppMode.HOME && (
          <HomeView 
            data={nutritionData} 
            affirmation={DAILY_AFFIRMATION} 
            lesson={DAILY_LESSON}
            onOpenRoadmap={() => setMode(AppMode.ROADMAP)}
            onLogMeal={() => {
                setSelectedDate(new Date());
                handleStartLogMeal();
            }}
            onOpenRecipeAssistant={() => setMode(AppMode.RECIPE_ASSISTANT)}
            targetLessonId={targetLessonId}
            currentLessonId={currentLessonId}
            completedLessonIds={completedLessonIds}
            onLessonCompleted={handleLessonCompleted}
          />
        )}
        
        {mode === AppMode.LIVE && (
          <LiveSession onClose={goHome} />
        )}

        {mode === AppMode.CHAT && (
          <ChatSession 
            onClose={goHome} 
            userProfile={userProfile}
            goal={userGoal}
            nutritionData={nutritionData}
          />
        )}

        {mode === AppMode.VISION && (
          <VisionSession onClose={goHome} />
        )}

        {mode === AppMode.ROADMAP && (
          <RoadmapView 
            onBack={goHome} 
            onOpenLesson={handleOpenLessonFromRoadmap}
            currentLessonId={currentLessonId}
            completedLessonIds={completedLessonIds}
          />
        )}

        {mode === AppMode.FOOD && (
           <FoodJournalView 
              history={foodHistory}
              onLogMeal={handleStartLogMeal}
              onEditMeal={handleStartEditMeal}
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
           />
        )}
        
        {mode === AppMode.RECIPE_ASSISTANT && (
            <RecipeAssistantView 
                onClose={() => setMode(AppMode.HOME)}
                onLogRecipe={handleLogRecipe}
                currentCalories={nutritionData.calories.current}
            />
        )}

        {mode === AppMode.LOG_MEAL && (
          <LogMealView 
            currentData={nutritionData}
            initialEntry={editingEntry}
            targetDate={selectedDate}
            onClose={handleCancelLog}
            onSave={handleSaveMeal}
            onRequestRecipe={() => setMode(AppMode.RECIPE_ASSISTANT)}
          />
        )}

        {mode === AppMode.PROGRESS && (
          <ProgressView 
            foodHistory={foodHistory}
            weightHistory={weightHistory}
            userProfile={userProfile}
            goal={userGoal}
            onUpdateProfile={handleUpdateProfile}
            onUpdateGoal={handleUpdateGoal}
            onLogWeight={handleLogWeight}
          />
        )}
      </main>

      {(mode === AppMode.HOME || mode === AppMode.FOOD || mode === AppMode.PROGRESS || mode === AppMode.ROADMAP) && (
        <BottomNav 
          activeMode={mode}
          onNavigate={setMode}
        />
      )}
    </div>
  );
}
