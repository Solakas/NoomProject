
export interface MacroNutrient {
  name: string;
  current: number;
  target: number;
  color: string; // Tailwind color class suffix (e.g. 'peach', 'teal')
}

export interface NutritionData {
  calories: {
    current: number; // Remaining
    target: number;  // Goal
    burned: number;  // Consumed
  };
  macros: MacroNutrient[];
}

export interface Affirmation {
  text: string;
  category: string;
}

export interface Lesson {
  season: string;
  title: string;
  subtitle: string;
  progress: number;
}

export enum AppMode {
  HOME = 'HOME',
  LIVE = 'LIVE',
  CHAT = 'CHAT',
  VISION = 'VISION',
  ROADMAP = 'ROADMAP',
  LOG_MEAL = 'LOG_MEAL',
  FOOD = 'FOOD',
  PROGRESS = 'PROGRESS',
  RECIPE_ASSISTANT = 'RECIPE_ASSISTANT'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  groundingUrls?: string[];
}

// --- Recipe Assistant ---

export interface RecipeSubstitution {
  original: string;
  replacement: string;
  description: string; // Greek explanation
  caloriesDelta: number; // negative for reduction
}

export interface RecipeSuggestion {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prepTime: number; // minutes
  difficulty: 'easy' | 'medium' | 'hard';
  caloriesPerServing: number;
  servings: number;
  macrosPerServing: {
    protein: number;
    carbs: number;
    fat: number;
  };
  substitutions: RecipeSubstitution[];
  equipment: string[];
}

// --- Meal Logging ---

export type MealType = 'breakfast' | 'snack_morning' | 'lunch' | 'snack_afternoon' | 'dinner' | 'snack';

export interface FoodItem {
  name: string;
  amount: string; // e.g. "2 slices" or "100g"
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodEntry {
  id: string;
  date: Date;
  mealType: MealType;
  mealLabel: string; // e.g. "Πρωινό"
  description?: string; // User text or auto-generated
  items: FoodItem[];
  totalCalories: number;
  totalMacros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

// --- Progress & Profile ---

export type GoalType = 'weight_loss' | 'maintenance' | 'muscle_gain' | 'healthy_eating';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high';
export type Gender = 'male' | 'female' | 'other';

export interface UserProfile {
  age: number;
  height: number; // cm
  gender: Gender;
  activity: ActivityLevel;
  startWeight: number;
}

export interface Goal {
  type: GoalType;
  targetWeight?: number;
  weeklyRate?: number; // kg per week (negative for loss)
  targetCalories: number;
}

export interface WeightEntry {
  id: string;
  date: Date;
  weight: number;
  fatPercent?: number;
  waterPercent?: number;
  musclePercent?: number;
  note?: string;
}

export interface PsychologyInsight {
  likes: string[];
  riskPatterns: string[];
  healthySwaps: string[];
  reflectionQuestion: string;
}
