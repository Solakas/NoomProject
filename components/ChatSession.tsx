
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile, Goal, NutritionData } from '../types';
import { GeminiService } from '../services/gemini';
import { Send, ArrowLeft, Search, BrainCircuit, Loader2, ExternalLink } from 'lucide-react';
import { Chat, GenerateContentResponse } from '@google/genai';

interface ChatSessionProps {
  onClose: () => void;
  userProfile: UserProfile;
  goal: Goal;
  nutritionData: NutritionData;
}

export const ChatSession: React.FC<ChatSessionProps> = ({ onClose, userProfile, goal, nutritionData }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Γεια σου! Είμαι η Μαρία. Πώς μπορώ να σε βοηθήσω σήμερα με τη διατροφή σου;' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Construct context from real-time data
  const contextString = `
    User Profile: ${userProfile.age} years old, ${userProfile.gender}, Height: ${userProfile.height}cm, Start Weight: ${userProfile.startWeight}kg, Activity Level: ${userProfile.activity}.
    Current Goal: ${goal.type}, Target Calories: ${nutritionData.calories.target} kcal/day.
    Today's Nutrition Status:
    - Calories Eaten: ${nutritionData.calories.burned} kcal
    - Calories Remaining: ${nutritionData.calories.current} kcal
    - Protein: ${nutritionData.macros.find(m => m.name === 'Πρωτεΐνη')?.current}/${nutritionData.macros.find(m => m.name === 'Πρωτεΐνη')?.target}g
    - Carbs: ${nutritionData.macros.find(m => m.name === 'Υδατ/κες')?.current}/${nutritionData.macros.find(m => m.name === 'Υδατ/κες')?.target}g
    - Fat: ${nutritionData.macros.find(m => m.name === 'Λιπαρά')?.current}/${nutritionData.macros.find(m => m.name === 'Λιπαρά')?.target}g
  `;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize chat session with context. Update if context changes (e.g. new meal logged).
  useEffect(() => {
    // Use Flash 2.5 by default for speed, Pro for Thinking mode
    const modelId = isThinkingMode ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';
    chatSessionRef.current = GeminiService.createChat(modelId, true, isThinkingMode, contextString);
  }, [isThinkingMode, contextString]); 

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
        if (!chatSessionRef.current) {
             const modelId = isThinkingMode ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';
             chatSessionRef.current = GeminiService.createChat(modelId, true, isThinkingMode, contextString);
        }

        const result = await chatSessionRef.current.sendMessage({ message: userMsg.text });
        const responseText = result.text || "Sorry, I couldn't generate a response.";
        
        // Extract grounding metadata if available
        const groundingChunks = (result as any).candidates?.[0]?.groundingMetadata?.groundingChunks;
        const urls: string[] = [];
        if (groundingChunks) {
            groundingChunks.forEach((chunk: any) => {
                if (chunk.web?.uri) urls.push(chunk.web.uri);
            });
        }

        const modelMsg: ChatMessage = { 
            role: 'model', 
            text: responseText, 
            isThinking: isThinkingMode,
            groundingUrls: urls
        };
        
        setMessages(prev => [...prev, modelMsg]);

    } catch (error) {
        console.error(error);
        setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-surface-light dark:bg-surface-dark">
      <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
         <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <ArrowLeft className="size-6 text-slate-700 dark:text-slate-200" />
            </button>
            <div>
                <h2 className="font-bold text-lg dark:text-white">Chat Assistant</h2>
                <p className="text-xs text-slate-500">Powered by Gemini {isThinkingMode ? '3 Pro' : '2.5 Flash'}</p>
            </div>
         </div>
         
         <button 
           onClick={() => setIsThinkingMode(!isThinkingMode)}
           className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${isThinkingMode ? 'bg-purple-100 text-purple-700 border-purple-300' : 'bg-slate-100 text-slate-600 border-transparent'}`}
         >
            <BrainCircuit className="size-4" />
            {isThinkingMode ? 'Thinking ON' : 'Think'}
         </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
         {messages.map((msg, idx) => (
             <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${msg.role === 'user' ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none'}`}>
                     {msg.isThinking && (
                         <div className="mb-2 flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-mono">
                             <BrainCircuit className="size-3" /> Thought Process Used
                         </div>
                     )}
                     <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                     
                     {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                         <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                             <p className="text-[10px] uppercase font-bold text-slate-400 mb-2 flex items-center gap-1"><Search className="size-3" /> Sources</p>
                             <div className="flex flex-wrap gap-2">
                                 {msg.groundingUrls.map((url, i) => (
                                     <a key={i} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                                         <ExternalLink className="size-3" /> Source {i + 1}
                                     </a>
                                 ))}
                             </div>
                         </div>
                     )}
                 </div>
             </div>
         ))}
         {isLoading && (
             <div className="flex justify-start">
                 <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none shadow-sm">
                     <Loader2 className="size-5 animate-spin text-peach" />
                 </div>
             </div>
         )}
         <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
         <div className="relative flex items-center gap-2">
             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about calories, recipes, or advice..."
                className="flex-1 h-12 pl-4 pr-12 rounded-full bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-peach outline-none text-sm"
             />
             <button 
               onClick={handleSend}
               disabled={!input.trim() || isLoading}
               className="absolute right-2 p-2 bg-peach rounded-full text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
             >
                <Send className="size-4" />
             </button>
         </div>
      </div>
    </div>
  );
};
