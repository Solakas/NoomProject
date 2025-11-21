import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, Upload, Sparkles, Trash2, Plus, Check, Loader2, Save } from 'lucide-react';
import { NutritionData, MealType, FoodItem, FoodEntry } from '../types';
import { MEAL_TYPE_LABELS } from '../constants';
import { GeminiService } from '../services/gemini';
import toast from 'react-hot-toast';

interface LogMealViewProps {
  currentData: NutritionData;
  initialEntry?: FoodEntry | null;
  onClose: () => void;
  onSave: (entry: FoodEntry) => void;
}

export const LogMealView: React.FC<LogMealViewProps> = ({ currentData, initialEntry, onClose, onSave }) => {
  const [mode, setMode] = useState<'text' | 'photo'>('text');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedItems, setAnalyzedItems] = useState<FoodItem[]>([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize for Edit Mode
  useEffect(() => {
    if (initialEntry) {
      setAnalyzedItems(initialEntry.items);
      setMealType(initialEntry.mealType);
      setHasAnalyzed(true);
      // If editing, we default to showing the results/edit view immediately
    }
  }, [initialEntry]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setHasAnalyzed(false);
    setAnalyzedItems([]);

    try {
      let result: { items: FoodItem[] } = { items: [] };

      if (mode === 'text') {
        if (!textInput.trim()) {
          toast.error('Παρακαλώ γράψε κάτι στο πεδίο κειμένου.');
          setIsAnalyzing(false);
          return;
        }
        result = await GeminiService.analyzeFoodText(textInput);
      } else {
        if (!selectedFile) {
          toast.error('Παρακαλώ επίλεξε μια φωτογραφία.');
          setIsAnalyzing(false);
          return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(selectedFile);
        await new Promise((resolve) => {
          reader.onloadend = async () => {
             const base64String = (reader.result as string).split(',')[1];
             result = await GeminiService.analyzeFoodImage(base64String, selectedFile.type);
             resolve(true);
          };
        });
      }

      setAnalyzedItems(result.items || []);
      setHasAnalyzed(true);
    } catch (error) {
      console.error("Analysis failed", error);
      toast.error("Υπήρξε πρόβλημα με την ανάλυση. Δοκίμασε ξανά.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (analyzedItems.length === 0) {
      toast.error("Δεν υπάρχουν τρόφιμα για αποθήκευση.");
      return;
    }

    const totalCalories = analyzedItems.reduce((acc, item) => acc + item.calories, 0);
    const totalMacros = analyzedItems.reduce((acc, item) => ({
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }), { protein: 0, carbs: 0, fat: 0 });

    const newEntry: FoodEntry = {
      id: initialEntry ? initialEntry.id : Date.now().toString(), // Keep ID if editing
      date: initialEntry ? initialEntry.date : new Date(),
      mealType,
      mealLabel: MEAL_TYPE_LABELS[mealType],
      items: analyzedItems,
      totalCalories,
      totalMacros
    };

    onSave(newEntry);
    toast.success(initialEntry ? "Το γεύμα ενημερώθηκε" : "Το γεύμα αποθηκεύτηκε 🙌");
    onClose();
  };

  const handleDeleteItem = (index: number) => {
    setAnalyzedItems(prev => prev.filter((_, i) => i !== index));
  };

  const totalStats = analyzedItems.reduce((acc, item) => ({
     calories: acc.calories + item.calories,
     protein: acc.protein + item.protein,
     carbs: acc.carbs + item.carbs,
     fat: acc.fat + item.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  // Calculate Remaining Calories correctly based on whether we are adding new or editing
  // If editing, we shouldn't double count the current meal in the "burned" derived outside. 
  // However, `currentData` passed from App usually reflects the *current committed state*.
  // For simple display, we just show daily totals.

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-surface-light dark:bg-surface-dark overflow-y-auto animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
           <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
               <ArrowLeft className="size-6 text-slate-700 dark:text-slate-200" />
           </button>
           <h2 className="font-bold text-lg text-slate-900 dark:text-white">{initialEntry ? 'Επεξεργασία γεύματος' : 'Καταχώριση γεύματος'}</h2>
        </div>
      </div>

      <div className="flex-1 p-4 pb-24 max-w-md mx-auto w-full space-y-6">
         {/* Mode Switcher - Hide if editing */}
         {!initialEntry && !hasAnalyzed && (
             <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                 <button 
                    onClick={() => setMode('text')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'text' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
                 >
                     Κείμενο
                 </button>
                 <button 
                    onClick={() => setMode('photo')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'photo' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
                 >
                     Φωτογραφία
                 </button>
             </div>
         )}

         {/* Inputs - Hide if we have analysis (Review Mode) */}
         {!hasAnalyzed && (
            <div className="space-y-4 animate-in fade-in duration-300">
                {mode === 'text' ? (
                    <textarea
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        disabled={isAnalyzing}
                        placeholder="Π.χ. 1 φέτα ψωμί ολικής, 2 φέτες γαλοπούλα, 1 φέτα τυρί light, 1 ποτήρι χυμός πορτοκάλι"
                        className="w-full h-32 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-peach outline-none resize-none text-slate-900 dark:text-white placeholder:text-slate-400"
                    />
                ) : (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${previewUrl ? 'border-peach' : 'border-slate-300 dark:border-slate-700 hover:border-peach'}`}
                    >
                        {previewUrl ? (
                            <img src={previewUrl} alt="Meal" className="absolute inset-0 w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                                <Camera className="size-8 text-slate-400 mx-auto mb-2" />
                                <p className="font-medium text-slate-600 dark:text-slate-300">Λήψη ή Επιλογή</p>
                                <p className="text-xs text-slate-400 mt-1">Βγάλε καθαρή φωτογραφία</p>
                            </div>
                        )}
                        <input 
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>
                )}

                <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Γεύμα</label>
                    <select 
                        value={mealType}
                        onChange={(e) => setMealType(e.target.value as MealType)}
                        className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-peach appearance-none"
                    >
                        {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>

                <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || (mode === 'text' && !textInput) || (mode === 'photo' && !selectedFile)}
                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                    {isAnalyzing ? (
                        <><Loader2 className="animate-spin size-5" /> {mode === 'text' ? 'Αναλύω το γεύμα...' : 'Αναγνωρίζω τα τρόφιμα...'}</>
                    ) : (
                        <><Sparkles className="size-5" /> Ανάλυση γεύματος με AI</>
                    )}
                </button>
            </div>
         )}

         {/* Results Section */}
         {hasAnalyzed && (
             <div className="space-y-6 animate-in slide-in-from-bottom duration-500 pt-0">
                 <div className="space-y-3">
                     {initialEntry ? (
                         <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Λεπτομέρειες</h3>
                            <select 
                                value={mealType}
                                onChange={(e) => setMealType(e.target.value as MealType)}
                                className="p-2 pr-8 rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-sm font-bold text-slate-900 dark:text-white"
                            >
                                {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                                    <option key={key} value={key}>{label}</option>
                                ))}
                            </select>
                         </div>
                     ) : (
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Αναγνωρισμένα τρόφιμα</h3>
                     )}

                     {analyzedItems.map((item, idx) => (
                         <div key={idx} className="flex items-start gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm animate-in fade-in">
                             <div className="flex-1 min-w-0">
                                 <div className="flex justify-between items-start">
                                     <h4 className="font-bold text-slate-900 dark:text-white truncate pr-2">{item.name}</h4>
                                     <button onClick={() => handleDeleteItem(idx)} className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                         <Trash2 className="size-4" />
                                     </button>
                                 </div>
                                 <p className="text-sm text-slate-500 mb-1">{item.amount}</p>
                                 <div className="flex gap-3 text-xs text-slate-500">
                                     <span className="font-medium text-slate-700 dark:text-slate-300">{item.calories} kcal</span>
                                     <span>P: {item.protein}g</span>
                                     <span>C: {item.carbs}g</span>
                                     <span>F: {item.fat}g</span>
                                 </div>
                             </div>
                         </div>
                     ))}
                     
                     {/* 
                        Note: Adding new items via AI manually implies restarting flow or a more complex modal. 
                        For now, we keep deletion as the primary edit action.
                        If creating new, we show the 'Add' button for future expansion.
                     */}
                     {!initialEntry && (
                         <button className="w-full py-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 font-bold text-sm hover:border-peach hover:text-peach-dark transition-colors flex items-center justify-center gap-1">
                             <Plus className="size-4" /> Προσθήκη τροφής
                         </button>
                     )}
                 </div>

                 <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
                     <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Σύνολο γεύματος</h3>
                     <div className="flex items-baseline gap-2 mb-2">
                         <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{Math.round(totalStats.calories)}</span>
                         <span className="font-bold text-slate-500">kcal</span>
                     </div>
                     <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-300">
                         <span>Πρωτ: <b>{Math.round(totalStats.protein)}g</b></span>
                         <span>Υδατ: <b>{Math.round(totalStats.carbs)}g</b></span>
                         <span>Λιπ: <b>{Math.round(totalStats.fat)}g</b></span>
                     </div>
                 </div>

                 <div className="flex gap-3 pt-2">
                     <button 
                        onClick={onClose}
                        className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
                     >
                         Ακύρωση
                     </button>
                     <button 
                        onClick={handleSave}
                        className="flex-[2] py-4 bg-peach text-slate-900 font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                     >
                         {initialEntry ? <><Save className="size-5" /> Ενημέρωση</> : <><Check className="size-5" /> Αποθήκευση</>}
                     </button>
                 </div>
             </div>
         )}
      </div>
    </div>
  );
};