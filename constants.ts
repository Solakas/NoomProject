import { NutritionData, Affirmation, Lesson, MealType } from './types';

export const APP_DATA: NutritionData = {
  calories: {
    current: 1250,
    target: 1800,
    burned: 550,
  },
  macros: [
    { name: 'Πρωτεΐνη', current: 45, target: 90, color: 'teal' },
    { name: 'Υδατ/κες', current: 80, target: 150, color: 'purple' },
    { name: 'Λιπαρά', current: 25, target: 60, color: 'peach' },
    { name: 'Φ. ίνες', current: 10, target: 25, color: 'green' },
  ],
};

export const DAILY_AFFIRMATION: Affirmation = {
  category: 'ΣΗΜΕΡΙΝΗ ΕΠΙΒΕΒΑΙΩΣΗ',
  text: 'Τιμώ το σώμα μου με μικρές, σταθερές πράξεις φροντίδας.',
};

export const DAILY_LESSON: Lesson = {
  season: 'Εποχή 1 · Θεμέλια',
  title: 'Κύκλος 1 – Τι είναι οι θερμίδες;',
  subtitle: '0% ολοκληρώθηκε',
  progress: 0,
};

export const BREAKFAST_IDEA = {
  title: 'Ιδέες για πρωινό',
  subtitle: 'Γρήγορες, χορταστικές επιλογές.',
  image: 'https://picsum.photos/200/200', 
};

// Map generic color names to specific Tailwind classes
export const COLOR_MAP: Record<string, { bg: string, text: string, bar: string }> = {
  peach: { bg: 'bg-peach', text: 'text-peach-dark', bar: 'bg-peach' },
  teal: { bg: 'bg-teal', text: 'text-teal-600', bar: 'bg-teal' },
  purple: { bg: 'bg-purple', text: 'text-purple-600', bar: 'bg-purple' },
  green: { bg: 'bg-green', text: 'text-green-600', bar: 'bg-green' },
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Πρωινό',
  snack_morning: 'Δεκατιανό',
  lunch: 'Μεσημεριανό',
  snack_afternoon: 'Απογευματινό',
  dinner: 'Βραδινό',
  snack: 'Σνακ',
};