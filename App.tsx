
import React, { useState, useMemo } from 'react';
import { AppMode, NutritionData, FoodEntry, UserProfile, Goal, WeightEntry } from './types';
import { APP_DATA, DAILY_AFFIRMATION, DAILY_LESSON } from './constants';
import { HomeView } from './components/HomeView';
import { LiveSession } from './components/LiveSession';
import { ChatSession } from './components/ChatSession';
import { VisionSession } from './components/VisionSession';
import { RoadmapView } from './components/RoadmapView';
import { LogMealView } from './components/LogMealView';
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
  
  // Data State
  const [foodHistory, setFoodHistory] = useState<FoodEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  
  // User Profile & Progress State
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [userGoal, setUserGoal] = useState<Goal>(INITIAL_GOAL);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(INITIAL_WEIGHT_HISTORY);

  // Derived Nutrition Data (Single source of truth)
  const nutritionData = useMemo<NutritionData>(() => {
    const totalBurned = foodHistory.reduce((acc, entry) => acc + entry.totalCalories, 0);
    
    const totalProtein = foodHistory.reduce((acc, entry) => acc + entry.totalMacros.protein, 0);
    const totalCarbs = foodHistory.reduce((acc, entry) => acc + entry.totalMacros.carbs, 0);
    const totalFat = foodHistory.reduce((acc, entry) => acc + entry.totalMacros.fat, 0);
    
    // Use userGoal target instead of static constant if available
    const dailyTarget = userGoal.targetCalories || APP_DATA.calories.target;

    return {
       calories: {
         current: Math.max(0, dailyTarget - totalBurned),
         target: dailyTarget,
         burned: totalBurned
       },
       macros: APP_DATA.macros.map(m => {
         if (m.name === 'Πρωτεΐνη') return { ...m, current: totalProtein };
         if (m.name === 'Υδατ/κες') return { ...m, current: totalCarbs };
         if (m.name === 'Λιπαρά') return { ...m, current: totalFat };
         return m;
       })
    };
  }, [foodHistory, userGoal]);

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
      
      {/* Global Header - Show on Home only. Progress now has its own styled header. */}
      {(mode === AppMode.HOME) && <Header />}

      <main className="flex-1 overflow-y-auto pb-24 relative">
        {mode === AppMode.HOME && (
          <HomeView 
            data={nutritionData} 
            affirmation={DAILY_AFFIRMATION} 
            lesson={DAILY_LESSON}
            onOpenRoadmap={() => setMode(AppMode.ROADMAP)}
            onLogMeal={handleStartLogMeal}
            targetLessonId={targetLessonId}
          />
        )}
        
        {mode === AppMode.LIVE && (
          <LiveSession onClose={goHome} />
        )}

        {mode === AppMode.CHAT && (
          <ChatSession onClose={goHome} />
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
           />
        )}

        {mode === AppMode.LOG_MEAL && (
          <LogMealView 
            currentData={nutritionData}
            initialEntry={editingEntry}
            onClose={handleCancelLog}
            onSave={handleSaveMeal}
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
