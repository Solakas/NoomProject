
import React, { useState, useMemo } from 'react';
import { AppMode, NutritionData, FoodEntry, UserProfile, Goal, WeightEntry, RecipeSuggestion } from './types';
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
import { Toaster } from 'react-hot-toast';

// Initial Mock Data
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
  { id: '1', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), weight: 73.5 },
  { id: '2', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), weight: 72.8 },
  { id: '3', date: new Date(), weight: 72.4 },
];

export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [targetLessonId, setTargetLessonId] = useState<string | null>(null);
  
  // Global Date Selection
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Data State
  const [foodHistory, setFoodHistory] = useState<FoodEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  
  // User Profile & Progress State
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [userGoal, setUserGoal] = useState<Goal>(INITIAL_GOAL);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(INITIAL_WEIGHT_HISTORY);

  // Derived Nutrition Data (Single source of truth)
  const nutritionData = useMemo<NutritionData>(() => {
    // Filter burned calories for the selected date only
    const dailyBurned = foodHistory
      .filter(entry => {
        const d = new Date(entry.date);
        return d.getDate() === selectedDate.getDate() &&
               d.getMonth() === selectedDate.getMonth() &&
               d.getFullYear() === selectedDate.getFullYear();
      })
      .reduce((acc, entry) => acc + entry.totalCalories, 0);
    
    // Calculate macros for the selected date
    const dailyProtein = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.protein, 0);
      
    const dailyCarbs = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.carbs, 0);
      
    const dailyFat = foodHistory
      .filter(entry => new Date(entry.date).toDateString() === selectedDate.toDateString())
      .reduce((acc, entry) => acc + entry.totalMacros.fat, 0);
    
    // Use userGoal target instead of static constant if available
    const dailyTarget = userGoal.targetCalories || APP_DATA.calories.target;

    return {
       calories: {
         current: Math.max(0, dailyTarget - dailyBurned),
         target: dailyTarget,
         burned: dailyBurned
       },
       macros: APP_DATA.macros.map(m => {
         if (m.name === 'Πρωτεΐνη') return { ...m, current: dailyProtein };
         if (m.name === 'Υδατ/κες') return { ...m, current: dailyCarbs };
         if (m.name === 'Λιπαρά') return { ...m, current: dailyFat };
         return m;
       })
    };
  }, [foodHistory, userGoal, selectedDate]);

  // Navigation Handlers
  const goHome = () => setMode(AppMode.HOME);

  const handleOpenLessonFromRoadmap = (lessonId: string) => {
    setTargetLessonId(lessonId);
    setMode(AppMode.HOME);
  };

  // Meal Logic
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
      // Update existing
      setFoodHistory(prev => prev.map(item => item.id === entry.id ? entry : item));
    } else {
      // Create new
      setFoodHistory(prev => [entry, ...prev]);
    }
    setMode(AppMode.FOOD);
  };

  const handleCancelLog = () => {
     setMode(AppMode.FOOD);
  };
  
  // Recipe Logic
  const handleLogRecipe = (recipe: RecipeSuggestion) => {
     // Convert recipe to a FoodEntry
     const newEntry: FoodEntry = {
         id: Date.now().toString(),
         date: new Date(), // Default to now, will be overridden in LogMealView if targetDate is used
         mealType: 'lunch', // Default, user can change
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

  // Progress Handlers
  const handleUpdateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleUpdateGoal = (goal: Goal) => {
    setUserGoal(goal);
  };

  const handleLogWeight = (entry: WeightEntry) => {
    setWeightHistory(prev => [...prev, entry].sort((a, b) => a.date.getTime() - b.date.getTime()));
  };

  return (
    <div className="relative min-h-screen bg-surface-light dark:bg-surface-dark overflow-hidden flex flex-col font-sans text-slate-800 dark:text-slate-100">
      <Toaster position="top-center" />
      
      {/* Global Header - Show on Home only. Progress & Journal have their own styled headers. */}
      {(mode === AppMode.HOME) && <Header />}

      <main className="flex-1 overflow-y-auto pb-24 relative">
        {mode === AppMode.HOME && (
          <HomeView 
            data={nutritionData} 
            affirmation={DAILY_AFFIRMATION} 
            lesson={DAILY_LESSON}
            onOpenRoadmap={() => setMode(AppMode.ROADMAP)}
            onLogMeal={() => {
                setSelectedDate(new Date()); // Default to today when logging from home
                handleStartLogMeal();
            }}
            onOpenRecipeAssistant={() => setMode(AppMode.RECIPE_ASSISTANT)}
            targetLessonId={targetLessonId}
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

      {/* Bottom Nav */}
      {(mode === AppMode.HOME || mode === AppMode.FOOD || mode === AppMode.PROGRESS || mode === AppMode.ROADMAP) && (
        <BottomNav 
          activeMode={mode}
          onNavigate={setMode}
        />
      )}
    </div>
  );
}
