
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, Sparkles, Loader2, Utensils, Clock, ChefHat, Flame, AlertCircle, CheckCircle, RefreshCw, ChevronRight, ArrowRight } from 'lucide-react';
import { RecipeSuggestion } from '../types';
import { GeminiService } from '../services/gemini';
import toast from 'react-hot-toast';

interface RecipeAssistantViewProps {
  onClose: () => void;
  onLogRecipe: (recipe: RecipeSuggestion) => void;
  currentCalories: number; // Remaining calories
}

export const RecipeAssistantView: React.FC<RecipeAssistantViewProps> = ({ onClose, onLogRecipe, currentCalories }) => {
  // State: Mode & Inputs
  const [step, setStep] = useState<'input' | 'results' | 'detail'>('input');
  const [inputMode, setInputMode] = useState<'text' | 'photo'>('text');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // State: Filters
  const [maxTime, setMaxTime] = useState<number | undefined>(undefined);
  const [equipment, setEquipment] = useState<string[]>([]);

  // State: Data
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeSuggestion | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("Ο σεφ σκέφτεται...");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const toggleEquipment = (item: string) => {
      setEquipment(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  // Dynamic loading text
  useEffect(() => {
    if (isAnalyzing) {
        const messages = [
            "Διαβάζω τα υλικά...",
            "Ελέγχω συνδυασμούς...",
            "Υπολογίζω θερμίδες...",
            "Σερβίρω ιδέες..."
        ];
        let i = 0;
        const interval = setInterval(() => {
            setLoadingMessage(messages[i % messages.length]);
            i++;
        }, 1500);
        return () => clearInterval(interval);
    } else {
        setLoadingMessage("Ο σεφ σκέφτεται...");
    }
  }, [isAnalyzing]);

  const handleFindRecipes = async () => {
      setIsAnalyzing(true);
      try {
          let base64Image: string | undefined;
          let mimeType: string | undefined;

          if (inputMode === 'photo' && selectedFile) {
              const reader = new FileReader();
              reader.readAsDataURL(selectedFile);
              await new Promise((resolve) => {
                  reader.onloadend = () => {
                     base64Image = (reader.result as string).split(',')[1];
                     mimeType = selectedFile.type;
                     resolve(true);
                  };
              });
          }

          const results = await GeminiService.suggestRecipes(
              { text: inputMode === 'text' ? textInput : undefined, base64Image, mimeType },
              { time: maxTime, equipment },
              currentCalories
          );
          
          if (results.length === 0) {
              toast.error('Δεν βρέθηκαν συνταγές. Δοκίμασε να δώσεις περισσότερα υλικά.');
          } else {
              setRecipes(results);
              setStep('results');
          }

      } catch (error) {
          console.error(error);
          toast.error('Υπήρξε ένα πρόβλημα. Δοκίμασε ξανά.');
      } finally {
          setIsAnalyzing(false);
      }
  };

  const handleSelectRecipe = (recipe: RecipeSuggestion) => {
      setSelectedRecipe(recipe);
      setStep('detail');
  };

  const handleCookThis = () => {
      if (selectedRecipe) {
          onLogRecipe(selectedRecipe);
      }
  };

  // --- Render Sub-Views ---

  const renderInput = () => (
      <div className="space-y-6">
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border border-orange-100 dark:border-orange-900/30">
              <p className="text-sm text-orange-800 dark:text-orange-200 leading-relaxed">
                 Πληκτρολόγησε ή φωτογράφησε τα υλικά που έχεις και θα σου προτείνουμε εύκολες συνταγές.
              </p>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
             <button 
                onClick={() => setInputMode('text')}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${inputMode === 'text' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
             >
                 Κείμενο
             </button>
             <button 
                onClick={() => setInputMode('photo')}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${inputMode === 'photo' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
             >
                 Φωτογραφία
             </button>
          </div>

          {/* Input Area */}
          {inputMode === 'text' ? (
             <textarea
               value={textInput}
               onChange={(e) => setTextInput(e.target.value)}
               placeholder="Π.χ. κοτόπουλο, πατάτες, πιπεριές, γιαούρτι..."
               className="w-full h-40 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-peach outline-none resize-none text-slate-900 dark:text-white placeholder:text-slate-400 transition-all focus:shadow-md"
             />
          ) : (
             <div 
                onClick={() => fileInputRef.current?.click()}
                className={`h-40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] ${previewUrl ? 'border-peach' : 'border-slate-300 dark:border-slate-700 hover:border-peach'}`}
             >
                {previewUrl ? (
                    <img src={previewUrl} alt="Ingredients" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                    <div className="text-center p-4">
                        <Camera className="size-8 text-slate-400 mx-auto mb-2" />
                        <p className="font-medium text-slate-600 dark:text-slate-300">Λήψη φωτογραφίας</p>
                        <p className="text-xs text-slate-400 mt-1">Ψυγείο, πάγκος ή ντουλάπι</p>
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

          {/* Filters */}
          <div className="space-y-4 pt-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Προαιρετικά Φίλτρα</h4>
              
              <div>
                  <p className="text-xs font-bold uppercase text-slate-500 mb-2">Χρονος</p>
                  <div className="flex gap-2">
                      {[15, 30, 45].map(t => (
                          <button 
                             key={t}
                             onClick={() => setMaxTime(maxTime === t ? undefined : t)}
                             className={`px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${maxTime === t ? 'bg-peach border-peach text-slate-900' : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 hover:border-peach'}`}
                          >
                              &lt; {t}'
                          </button>
                      ))}
                  </div>
              </div>

              <div>
                  <p className="text-xs font-bold uppercase text-slate-500 mb-2">Εξοπλισμος</p>
                  <div className="flex flex-wrap gap-2">
                      {['Air fryer', 'Φούρνος', 'Τηγάνι', 'Κατσαρόλα'].map(eq => (
                          <button 
                             key={eq}
                             onClick={() => toggleEquipment(eq)}
                             className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all active:scale-95 ${equipment.includes(eq) ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 text-blue-700 dark:text-blue-300' : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 hover:border-blue-200'}`}
                          >
                              {eq}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
          
          <div className="pt-4">
              <button 
                onClick={handleFindRecipes}
                disabled={(inputMode === 'text' && !textInput) || (inputMode === 'photo' && !selectedFile)}
                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                  <Sparkles className="size-5" /> Βρες συνταγές
              </button>
          </div>
      </div>
  );

  const renderLoading = () => (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6 animate-pulse">
          <div className="relative">
              <div className="size-24 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                  <ChefHat className="size-12 text-orange-500" />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-800 p-2 rounded-full shadow-md">
                   <Loader2 className="size-6 text-peach animate-spin" />
              </div>
          </div>
          <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{loadingMessage}</h3>
              <p className="text-slate-500 dark:text-slate-400">Αναλύουμε τα υλικά σου για να βρούμε τις καλύτερες συνταγές.</p>
          </div>
      </div>
  );

  const renderResults = () => (
      <div className="space-y-6">
          <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Προτάσεις για σένα</h3>
              <button onClick={() => setStep('input')} className="text-xs font-bold text-slate-500 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  <RefreshCw className="size-3" /> Νέα αναζήτηση
              </button>
          </div>

          <div className="grid gap-4">
              {recipes.map((recipe) => (
                  <div 
                    key={recipe.id}
                    onClick={() => handleSelectRecipe(recipe)}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-sm active:scale-[0.98] transition-all cursor-pointer hover:border-peach hover:shadow-md hover:-translate-y-1 group"
                  >
                      <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-slate-900 dark:text-white text-lg leading-tight group-hover:text-peach-dark transition-colors">{recipe.title}</h4>
                          <ChevronRight className="size-5 text-slate-300 group-hover:text-peach transition-colors" />
                      </div>
                      
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{recipe.description}</p>

                      <div className="flex flex-wrap gap-2 mb-4">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium">
                              <Clock className="size-3" /> {recipe.prepTime}'
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium">
                              <Utensils className="size-3" /> {recipe.difficulty === 'easy' ? 'Εύκολη' : 'Μέτρια'}
                          </span>
                          {recipe.equipment?.slice(0,2).map(eq => (
                              <span key={eq} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 text-xs font-medium">
                                  {eq}
                              </span>
                          ))}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                          <div className="flex items-center gap-1">
                              <Flame className="size-4 text-orange-500" />
                              <span className="text-sm font-bold text-slate-900 dark:text-white">{recipe.caloriesPerServing} <span className="text-xs font-normal text-slate-500">kcal/μερίδα</span></span>
                          </div>
                          
                          {recipe.caloriesPerServing <= currentCalories ? (
                              <span className="text-[10px] font-bold uppercase text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
                                  Within Budget
                              </span>
                          ) : (
                              <span className="text-[10px] font-bold uppercase text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full">
                                  Slightly Over
                              </span>
                          )}
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  const renderDetail = () => {
      if (!selectedRecipe) return null;
      
      return (
          <div className="space-y-6 pb-24">
              <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">{selectedRecipe.title}</h3>
                  <p className="text-slate-600 dark:text-slate-300">{selectedRecipe.description}</p>
                  
                  <div className="flex gap-4 py-2">
                      <div className="text-center">
                          <p className="text-xs font-bold uppercase text-slate-500">Χρονος</p>
                          <p className="font-bold text-slate-900 dark:text-white">{selectedRecipe.prepTime}'</p>
                      </div>
                      <div className="text-center border-l border-slate-200 dark:border-slate-700 pl-4">
                          <p className="text-xs font-bold uppercase text-slate-500">Δυσκολια</p>
                          <p className="font-bold text-slate-900 dark:text-white">{selectedRecipe.difficulty === 'easy' ? 'Εύκολη' : 'Μέτρια'}</p>
                      </div>
                      <div className="text-center border-l border-slate-200 dark:border-slate-700 pl-4">
                          <p className="text-xs font-bold uppercase text-slate-500">Θερμιδες</p>
                          <p className="font-bold text-peach-dark">{selectedRecipe.caloriesPerServing}</p>
                      </div>
                  </div>
              </div>

              <div className="space-y-3">
                  <h4 className="font-bold text-lg text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Υλικά</h4>
                  <ul className="space-y-2">
                      {selectedRecipe.ingredients.map((ing, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                              <div className="size-1.5 rounded-full bg-peach mt-1.5 shrink-0" />
                              {ing}
                          </li>
                      ))}
                  </ul>
              </div>

              <div className="space-y-3">
                  <h4 className="font-bold text-lg text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Εκτέλεση</h4>
                  <div className="space-y-4">
                      {selectedRecipe.steps.map((step, idx) => (
                          <div key={idx} className="flex gap-3">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                                  {idx + 1}
                              </span>
                              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{step}</p>
                          </div>
                      ))}
                  </div>
              </div>
              
              {selectedRecipe.substitutions.length > 0 && (
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 border border-green-100 dark:border-green-900/30">
                      <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="size-5 text-green-600 dark:text-green-400" />
                          <h4 className="font-bold text-green-800 dark:text-green-200">Έξυπνες Αντικαταστάσεις</h4>
                      </div>
                      <div className="space-y-3">
                          {selectedRecipe.substitutions.map((sub, idx) => (
                              <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl p-3 text-sm shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-white mb-1">
                                      <span className="line-through text-slate-400">{sub.original}</span>
                                      <ArrowRight className="size-3 text-slate-400" />
                                      <span className="text-green-600 dark:text-green-400">{sub.replacement}</span>
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{sub.description}</p>
                                  <span className="text-[10px] font-bold text-green-600 bg-green-100 dark:bg-green-900/40 px-1.5 py-0.5 rounded">
                                      {sub.caloriesDelta} kcal
                                  </span>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800">
                   <button 
                      onClick={handleCookThis}
                      className="w-full py-4 bg-peach text-slate-900 font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                   >
                       <ChefHat className="size-5" /> Το έφτιαξα – Καταχώριση
                   </button>
              </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-surface-light dark:bg-surface-dark overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
           <button onClick={step === 'detail' ? () => setStep('results') : step === 'results' ? () => setStep('input') : onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-90">
               <ArrowLeft className="size-6 text-slate-700 dark:text-slate-200" />
           </button>
           <div>
               <h2 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">
                   {step === 'detail' ? 'Συνταγή' : 'Βοηθός Μαγειρικής'}
               </h2>
           </div>
        </div>
      </div>

      <div className="flex-1 p-4 pb-24 max-w-md mx-auto w-full">
          {isAnalyzing ? renderLoading() : (
              <>
                 {step === 'input' && renderInput()}
                 {step === 'results' && renderResults()}
                 {step === 'detail' && renderDetail()}
              </>
          )}
      </div>
    </div>
  );
};
