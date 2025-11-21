import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/gemini';
import { ArrowLeft, Upload, Image as ImageIcon, Video as VideoIcon, CheckCircle, AlertCircle } from 'lucide-react';

interface VisionSessionProps {
  onClose: () => void;
}

export const VisionSession: React.FC<VisionSessionProps> = ({ onClose }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setAnalysis(null);
    }
  };

  const handleAnalyze = async () => {
      if (!selectedFile) return;

      setIsLoading(true);
      try {
          const reader = new FileReader();
          reader.onloadend = async () => {
              const base64String = (reader.result as string).split(',')[1]; // Remove data URL prefix
              const mimeType = selectedFile.type;
              
              let result = '';
              if (mimeType.startsWith('image/')) {
                  result = await GeminiService.analyzeImage(base64String, mimeType, "Analyze this food image. Estimate calories and macronutrients (Protein, Carbs, Fat). Be concise.");
              } else if (mimeType.startsWith('video/')) {
                  // Note: Large videos should use File API, but here we assume short clips for base64
                  result = await GeminiService.analyzeVideo(base64String, mimeType, "Analyze this video. Describe the exercise form or the cooking steps shown.");
              }
              setAnalysis(result);
              setIsLoading(false);
          };
          reader.readAsDataURL(selectedFile);
      } catch (error) {
          console.error(error);
          setAnalysis("Error analyzing media. Please try a smaller file or image.");
          setIsLoading(false);
      }
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-surface-light dark:bg-surface-dark overflow-y-auto">
      <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
         <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <ArrowLeft className="size-6 text-slate-700 dark:text-slate-200" />
            </button>
            <h2 className="font-bold text-lg dark:text-white">Media Analysis</h2>
         </div>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6">
         {/* Upload Area */}
         <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl h-64 flex flex-col items-center justify-center cursor-pointer transition-colors ${previewUrl ? 'border-peach bg-slate-50 dark:bg-slate-900' : 'border-slate-300 dark:border-slate-700 hover:border-peach'}`}
         >
            {previewUrl ? (
                selectedFile?.type.startsWith('video/') ? (
                    <video src={previewUrl} controls className="h-full w-full object-contain rounded-2xl" />
                ) : (
                    <img src={previewUrl} alt="Preview" className="h-full w-full object-contain rounded-2xl" />
                )
            ) : (
                <div className="text-center p-6">
                    <div className="mx-auto size-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-500">
                        <Upload className="size-6" />
                    </div>
                    <p className="font-bold text-slate-900 dark:text-white">Click to upload</p>
                    <p className="text-sm text-slate-500 mt-1">Images or Short Videos</p>
                </div>
            )}
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*,video/*" 
                className="hidden" 
            />
         </div>

         {/* Action Button */}
         <button 
            onClick={handleAnalyze}
            disabled={!selectedFile || isLoading}
            className="w-full py-4 rounded-2xl bg-peach font-bold text-slate-900 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
         >
            {isLoading ? (
                <>Analyzing...</>
            ) : (
                <>Analyze Content</>
            )}
         </button>

         {/* Results */}
         {analysis && (
             <div className="animate-in slide-in-from-bottom duration-500">
                 <div className="flex items-center gap-2 mb-2 text-teal-600 font-bold text-sm uppercase tracking-wide">
                    <CheckCircle className="size-4" /> Analysis Result
                 </div>
                 <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                    {analysis}
                 </div>
             </div>
         )}
         
         {!analysis && !isLoading && (
             <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-start gap-3">
                 <AlertCircle className="size-5 text-blue-500 shrink-0 mt-0.5" />
                 <p className="text-xs text-blue-700 dark:text-blue-300">
                     Gemini 3 Pro will analyze your media for nutritional info (images) or activity details (video).
                 </p>
             </div>
         )}
      </div>
    </div>
  );
};
