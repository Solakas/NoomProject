
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, Upload, Sparkles, Trash2, Plus, Check, Loader2, Save, Calendar, ScanBarcode, Type as TypeIcon, ChefHat, ChevronDown, Sun, Utensils, Moon, IceCream, Coffee, Cookie } from 'lucide-react';
import { NutritionData, MealType, FoodItem, FoodEntry } from '../types';
import { MEAL_TYPE_LABELS } from '../constants';
import { GeminiService } from '../services/gemini';
import toast from 'react-hot-toast';

// Declare external library for TS
declare const Html5Qrcode: any;

interface LogMealViewProps {
  currentData: NutritionData;
  initialEntry?: FoodEntry | null;
  targetDate?: Date;
  onClose: () => void;
  onSave: (entry: FoodEntry) => void;
  onRequestRecipe: () => void;
}

const MEAL_ICONS: Record<string, { icon: any, color: string }> = {
  breakfast: { icon: Sun, color: 'text-amber-500' },
  snack_morning: { icon: Coffee, color: 'text-orange-400' },
  lunch: { icon: Utensils, color: 'text-green-500' },
  snack_afternoon: { icon: Cookie, color: 'text-pink-400' },
  dinner: { icon: Moon, color: 'text-indigo-500' },
  snack: { icon: IceCream, color: 'text-sky-500' },
};

export const LogMealView: React.FC<LogMealViewProps> = ({ currentData, initialEntry, targetDate, onClose, onSave, onRequestRecipe }) => {
  const [mode, setMode] = useState<'text' | 'photo' | 'barcode'>('text');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedItems, setAnalyzedItems] = useState<FoodItem[]>([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  
  // Barcode specific
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Determine the effective date for this entry
  const effectiveDate = initialEntry ? initialEntry.date : (targetDate || new Date());
  const isToday = effectiveDate.toDateString() === new Date().toDateString();

  // Initialize for Edit Mode or Prefilled Recipe
  useEffect(() => {
    if (initialEntry) {
      setAnalyzedItems(initialEntry.items);
      setMealType(initialEntry.mealType);
      
      // For recipe logging, we consider it "analyzed" already so we skip the input step
      if (initialEntry.items.length > 0) {
          setHasAnalyzed(true);
      }
      
      // If there's a description (e.g. recipe name), log it if needed or keep meal type default
    }
  }, [initialEntry]);

  // Handle Scanner Lifecycle
  useEffect(() => {
      if (mode === 'barcode' && !hasAnalyzed && !isScanning) {
         startScanner();
      } else {
         stopScanner();
      }
      return () => {
          stopScanner();
      }
  }, [mode, hasAnalyzed]);

  const startScanner = () => {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
          const element = document.getElementById('qr-reader');
          if (element && typeof Html5Qrcode !== 'undefined') {
             const html5QrCode = new Html5Qrcode("qr-reader");
             scannerRef.current = html5QrCode;
             
             const config = { fps: 10, qrbox: { width: 250, height: 250 } };
             html5QrCode.start(
                 { facingMode: "environment" }, 
                 config, 
                 onScanSuccess,
                 (err: any) => { /* ignore failures usually */ }
             ).then(() => {
                 setIsScanning(true);
             }).catch((err: any) => {
                 console.error("Error starting scanner", err);
                 toast.error("Δεν βρέθηκε κάμερα για σάρωση.");
             });
          }
      }, 100);
  };

  const stopScanner = () => {
      if (scannerRef.current) {
          scannerRef.current.stop().then(() => {
              scannerRef.current.clear();
              scannerRef.current = null;
              setIsScanning(false);
          }).catch((err: any) => {
              console.log("Failed to stop scanner", err);
          });
      }
  };

  const onScanSuccess = (decodedText: string) => {
      stopScanner();
      handleBarcodeAnalysis(decodedText);
  };

  const handleBarcodeAnalysis = async (barcode: string) => {
      setIsAnalyzing(true);
      try {
          const result = await GeminiService.lookupBarcode(barcode);
          if (result.items && result.items.length > 0) {
              setAnalyzedItems(result.items);
              setHasAnalyzed(true);
              toast.success("Το προϊόν βρέθηκε!");
          } else {
              toast.error("Δεν βρέθηκαν πληροφορίες για αυτό το barcode.");
              setMode('text'); // Fallback
          }
      } catch (error) {
          console.error(error);
          toast.error("Σφάλμα κατά την αναζήτηση barcode.");
          setMode('text');
      } finally {
          setIsAnalyzing(false);
      }
  };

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
      } else if (mode === 'photo') {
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
      id: initialEntry ? initialEntry.id : Date.now().toString(), 
      // Use existing date if editing, otherwise use targetDate (selected date from journal)
      date: initialEntry ? initialEntry.date : effectiveDate,
      mealType,
      mealLabel: MEAL_TYPE_LABELS[mealType],
      // Keep description if it exists (from Recipe Assistant), otherwise undefined
      description: initialEntry?.description, 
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

  const currentMealConfig = MEAL_ICONS[mealType] || MEAL_ICONS.snack;
  const CurrentIcon = currentMealConfig.icon;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-surface-light dark:bg-surface-dark overflow-y-auto animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
           <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-90">
               <ArrowLeft className="size-6 text-slate-700 dark:text-slate-200" />
           </button>
           <div>
               <h2 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">{initialEntry ? 'Επεξεργασία' : 'Καταχώριση'}</h2>
               {!isToday && (
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="size-3" />
                      {effectiveDate.toLocaleDateString('el-GR', { day: 'numeric', month: 'long' })}
                  </p>
               )}
           </div>
        </div>
      </div>

      <div className="flex-1 p-4 pb-24 max-w-md mx-auto w-full space-y-6">
         {/* Mode Switcher - Hide if already analyzed */}
         {!hasAnalyzed && (
             <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                 <button 
                    onClick={() => setMode('text')}
                    className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs font-bold rounded-lg transition-all active:scale-95 ${mode === 'text' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                     <TypeIcon className="size-4" />
                     Κείμενο
                 </button>
                 <button 
                    onClick={() => setMode('photo')}
                    className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs font-bold rounded-lg transition-all active:scale-95 ${mode === 'photo' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                     <Camera className="size-4" />
                     Φωτογραφία
                 </button>
                 <button 
                    onClick={() => setMode('barcode')}
                    className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs font-bold rounded-lg transition-all active:scale-95 ${mode === 'barcode' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                     <ScanBarcode className="size-4" />
                     Barcode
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
                        className="w-full h-64 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-peach outline-none resize-none text-slate-900 dark:text-white placeholder:text-slate-400 transition-all focus:shadow-md"
                    />
                ) : mode === 'photo' ? (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] ${previewUrl ? 'border-peach' : 'border-slate-300 dark:border-slate-700 hover:border-peach'}`}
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
                ) : (
                    // Barcode Scanner UI
                    <div className="h-64 rounded-2xl overflow-hidden bg-black relative animate-in zoom-in duration-300">
                        <div id="qr-reader" className="w-full h-full"></div>
                        {isScanning && (
                             <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                 <div className="w-48 h-48 border-2 border-peach/70 rounded-xl relative">
                                     <div className="absolute top-0 left-0 w-full h-0.5 bg-peach shadow-[0_0_10px_#FEC89A] animate-[scan_2s_infinite_ease-in-out]"></div>
                                 </div>
                                 <style>{`
                                   @keyframes scan {
                                     0% { top: 0; opacity: 0; }
                                     10% { opacity: 1; }
                                     90% { opacity: 1; }
                                     100% { top: 100%; opacity: 0; }
                                   }
                                 `}</style>
                             </div>
                        )}
                        {!isScanning && (
                            <div className="absolute inset-0 flex items-center justify-center text-white/70">
                                <Loader2 className="animate-spin size-8" />
                            </div>
                        )}
                    </div>
                )}

                <div className="relative group">
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Γεύμα</label>
                    <div className="absolute left-3 top-9 p-2 bg-white dark:bg-slate-700 rounded-xl shadow-sm transition-transform group-hover:scale-105 pointer-events-none z-10">
                        <CurrentIcon className={`size-5 ${currentMealConfig.color}`} />
                    </div>
                    <select 
                        value={mealType}
                        onChange={(e) => setMealType(e.target.value as MealType)}
                        className="w-full p-4 pl-16 pr-10 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-peach appearance-none transition-all font-bold text-sm hover:border-peach cursor-pointer relative"
                    >
                        {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-9 pointer-events-none text-slate-400">
                        <ChevronDown className="size-5" />
                    </div>
                </div>

                {mode !== 'barcode' && (
                    <button 
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || (mode === 'text' && !textInput) || (mode === 'photo' && !selectedFile)}
                        className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                    >
                        {isAnalyzing ? (
                            <><Loader2 className="animate-spin size-5" /> Αναλύω...</>
                        ) : (
                            <><Sparkles className="size-5" /> Ανάλυση με AI</>
                        )}
                    </button>
                )}
                
                {/* Status for barcode analysis happening after scan */}
                {mode === 'barcode' && isAnalyzing && (
                    <div className="flex items-center justify-center gap-2 text-peach font-bold p-4 animate-pulse">
                        <Loader2 className="animate-spin size-5" /> Αναζήτηση barcode...
                    </div>
                )}
                
                {/* Link to Recipe Assistant */}
                <button 
                    onClick={onRequestRecipe}
                    className="w-full py-3 text-slate-500 dark:text-slate-400 font-medium text-sm hover:text-peach hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                    <ChefHat className="size-4" /> Χρειάζεσαι ιδέες συνταγών;
                </button>
            </div>
         )}

         {/* Results Section */}
         {hasAnalyzed && (
             <div className="space-y-6 animate-in slide-in-from-bottom duration-500 pt-0">
                 <div className="space-y-3">
                     {initialEntry ? (
                         <div className="flex items-center justify-between mb-4">
                            <div className="flex flex-col">
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Λεπτομέρειες</h3>
                                {initialEntry.description && (
                                    <p className="text-xs text-slate-500 italic line-clamp-1">{initialEntry.description}</p>
                                )}
                            </div>
                            <div className="relative">
                                <div className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                                    <CurrentIcon className={`size-4 ${currentMealConfig.color}`} />
                                </div>
                                <select 
                                    value={mealType}
                                    onChange={(e) => setMealType(e.target.value as MealType)}
                                    className="pl-8 pr-8 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-sm font-bold text-slate-900 dark:text-white appearance-none cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors focus:ring-2 focus:ring-peach outline-none"
                                >
                                    {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <ChevronDown className="size-3" />
                                </div>
                            </div>
                         </div>
                     ) : (
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Αναγνωρισμένα τρόφιμα</h3>
                        </div>
                     )}

                     {analyzedItems.map((item, idx) => (
                         <div key={idx} className="flex items-start gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 50}ms` }}>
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
                     
                     {!initialEntry && (
                         <button className="w-full py-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 font-bold text-sm hover:border-peach hover:text-peach-dark transition-colors flex items-center justify-center gap-1 active:scale-[0.99]">
                             <Plus className="size-4" /> Προσθήκη τροφής
                         </button>
                     )}
                 </div>

                 <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 animate-in fade-in">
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
                        className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors active:scale-[0.98]"
                     >
                         Ακύρωση
                     </button>
                     <button 
                        onClick={handleSave}
                        className="flex-[2] py-4 bg-peach text-slate-900 font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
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
