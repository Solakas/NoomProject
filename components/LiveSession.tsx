import React, { useEffect, useRef, useState } from 'react';
import { GeminiService } from '../services/gemini';
import { AudioUtils } from '../services/audio';
import { X, Mic, Volume2 } from 'lucide-react';

interface LiveSessionProps {
  onClose: () => void;
}

export const LiveSession: React.FC<LiveSessionProps> = ({ onClose }) => {
  const [status, setStatus] = useState<'connecting' | 'active' | 'error'>('connecting');
  const [volume, setVolume] = useState(0);
  
  // Refs for managing session and audio resources
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    startLiveSession();
    return () => cleanup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Visualizer
  useEffect(() => {
    let animId: number;
    if (status === 'active' && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        const draw = () => {
            ctx.clearRect(0, 0, 300, 100);
            // Simple simulation of voice wave based on volume
            const time = Date.now() / 300;
            ctx.fillStyle = '#FEC89A'; // Peach
            
            const bars = 20;
            for (let i=0; i<bars; i++) {
               const h = Math.sin(time + i) * (volume * 50) + 10;
               ctx.fillRect(i * 15 + 5, 50 - h/2, 8, h);
            }
            animId = requestAnimationFrame(draw);
        };
        draw();
    }
    return () => cancelAnimationFrame(animId);
  }, [status, volume]);

  const startLiveSession = async () => {
    try {
      setStatus('connecting');
      
      // 1. Get User Media
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // 2. Connect to Gemini Live
      const sessionPromise = GeminiService.connectLive(
        (audioBuffer) => {
            // When model speaks, bump volume visualization randomly for demo effect
            setVolume(Math.random() * 0.8 + 0.2);
            setTimeout(() => setVolume(0), audioBuffer.duration * 1000);
        },
        (user, model) => {
            // Handle transcripts if needed
        },
        (err) => {
            console.error("Live API Error:", err);
            setStatus('error');
        }
      );
      sessionRef.current = sessionPromise;

      // 3. Setup Input Audio Pipeline
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      // Use ScriptProcessor for compatibility with example pattern
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
         const inputData = e.inputBuffer.getChannelData(0);
         
         // Calculate volume for visualizer
         let sum = 0;
         for(let i=0; i<inputData.length; i++) sum += inputData[i]*inputData[i];
         const rms = Math.sqrt(sum / inputData.length);
         // Only set volume if not model speaking (simplified collision logic)
         setVolume(prev => Math.max(prev * 0.9, rms * 5)); 

         const pcmBlob = AudioUtils.createPcmBlob(inputData);
         
         sessionPromise.then(session => {
             session.sendRealtimeInput({ media: pcmBlob });
         });
      };

      source.connect(processor);
      processor.connect(ctx.destination);

      setStatus('active');

    } catch (e) {
      console.error(e);
      setStatus('error');
    }
  };

  const cleanup = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    if (processorRef.current) processorRef.current.disconnect();
    
    // Since session doesn't expose explicit close on the promise wrapper easily in the example,
    // we rely on page tear-down or assume the connection drops when context dies.
    // Ideally we store the session object after promise resolves.
    sessionRef.current?.then((s: any) => s.close && s.close());
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900 text-white animate-in fade-in duration-300">
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-2 text-peach font-bold tracking-wider uppercase text-sm">
          <span className="relative flex h-3 w-3">
             <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-peach opacity-75 ${status === 'active' ? '' : 'hidden'}`}></span>
             <span className={`relative inline-flex rounded-full h-3 w-3 ${status === 'active' ? 'bg-peach' : 'bg-slate-500'}`}></span>
          </span>
          {status === 'connecting' ? 'Connecting...' : status === 'active' ? 'Live Session' : 'Connection Failed'}
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20">
           <X className="size-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-12 p-8 text-center">
        <div className="relative">
            <div className={`size-32 rounded-full bg-gradient-to-br from-peach to-purple-400 blur-3xl opacity-20 ${status === 'active' ? 'animate-pulse' : ''}`}></div>
            <div className="absolute inset-0 flex items-center justify-center">
                 <Mic className={`size-16 ${status === 'active' ? 'text-peach' : 'text-slate-500'}`} />
            </div>
        </div>
        
        <div className="h-32 w-full flex items-center justify-center">
            <canvas ref={canvasRef} width="300" height="100"></canvas>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-2">Listening...</h2>
          <p className="text-slate-400 max-w-xs mx-auto">Talk naturally to Maria about your nutrition goals or ask for advice.</p>
        </div>
      </div>
      
      <div className="p-8 flex justify-center">
         <button 
           onClick={status === 'active' ? cleanup : startLiveSession}
           className={`rounded-full px-8 py-4 font-bold text-slate-900 transition-transform active:scale-95 ${status === 'active' ? 'bg-red-500 text-white' : 'bg-peach'}`}
         >
           {status === 'active' ? 'End Session' : 'Retry'}
         </button>
      </div>
    </div>
  );
};
