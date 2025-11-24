
import React, { useState } from 'react';
import { Check, ArrowLeft, User, Mail, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

interface StepCreateAccountProps {
  onBack: () => void;
  onComplete: (username: string, email: string, password: string) => void;
}

export const StepCreateAccount: React.FC<StepCreateAccountProps> = ({ onBack, onComplete }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [errors, setErrors] = useState<{ username?: string; email?: string; password?: string }>({});

  const validate = () => {
    const newErrors: { username?: string; email?: string; password?: string } = {};
    let isValid = true;

    if (!username.trim() || username.length < 3) {
      newErrors.username = 'Το όνομα χρήστη πρέπει να έχει τουλάχιστον 3 χαρακτήρες.';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      newErrors.email = 'Παρακαλώ εισάγετε ένα έγκυρο email.';
      isValid = false;
    }

    if (!password || password.length < 6) {
      newErrors.password = 'Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validate()) {
      onComplete(username, email, password);
    }
  };

  return (
    <div className="flex flex-col h-full p-6 animate-in fade-in slide-in-from-right duration-500 overflow-y-auto pb-32">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Δημιούργησε τον λογαριασμό σου</h2>
        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
          Ο λογαριασμός αυτός επιτρέπει στην εφαρμογή να θυμάται τα δεδομένα και την πρόοδό σου.
        </p>
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-900/30 mb-8 flex gap-3 items-start">
         <ShieldCheck className="size-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
         <p className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
            Τα δεδομένα σου (βάρος, απαντήσεις, ιστορικό) αποθηκεύονται <strong>τοπικά στη συσκευή σου</strong> για μέγιστη ιδιωτικότητα σε αυτό το στάδιο.
         </p>
      </div>

      <div className="space-y-5">
         {/* Username */}
         <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 ml-1">Όνομα χρήστη</label>
            <div className="relative">
                <div className="absolute left-4 top-3.5 text-slate-400">
                    <User className="size-5" />
                </div>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="π.χ. MariaK"
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-2 outline-none transition-all font-medium text-slate-900 dark:text-white ${errors.username ? 'border-red-300 focus:border-red-500' : 'border-transparent focus:border-peach'}`}
                />
            </div>
            {errors.username && (
                <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                    <AlertCircle className="size-3" /> {errors.username}
                </p>
            )}
         </div>

         {/* Email */}
         <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 ml-1">Email</label>
            <div className="relative">
                <div className="absolute left-4 top-3.5 text-slate-400">
                    <Mail className="size-5" />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-2 outline-none transition-all font-medium text-slate-900 dark:text-white ${errors.email ? 'border-red-300 focus:border-red-500' : 'border-transparent focus:border-peach'}`}
                />
            </div>
            {errors.email && (
                <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                    <AlertCircle className="size-3" /> {errors.email}
                </p>
            )}
         </div>

         {/* Password */}
         <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 ml-1">Κωδικός πρόσβασης</label>
            <div className="relative">
                <div className="absolute left-4 top-3.5 text-slate-400">
                    <Lock className="size-5" />
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="******"
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-2 outline-none transition-all font-medium text-slate-900 dark:text-white ${errors.password ? 'border-red-300 focus:border-red-500' : 'border-transparent focus:border-peach'}`}
                />
            </div>
            {errors.password && (
                <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                    <AlertCircle className="size-3" /> {errors.password}
                </p>
            )}
         </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 z-10 flex gap-3">
          <button 
            onClick={onBack}
            className="p-4 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
          >
            <ArrowLeft className="size-6" />
          </button>
          <button 
            onClick={handleSubmit}
            className="flex-1 py-4 bg-green-500 text-white font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
          >
            <Check className="size-5" /> Ολοκλήρωση
          </button>
      </div>
    </div>
  );
};
