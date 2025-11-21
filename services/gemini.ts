
import { GoogleGenAI, Modality, LiveServerMessage, GenerateContentResponse, Type } from "@google/genai";
import { AudioUtils } from "./audio";
import { FoodEntry, PsychologyInsight } from "../types";

// Access API Key safely
const API_KEY = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const GeminiService = {
  /**
   * Text Chat with Search Grounding and Thinking Mode
   */
  createChat: (modelId: string = 'gemini-3-pro-preview', useSearch: boolean = false, useThinking: boolean = false) => {
    const tools: any[] = [];
    if (useSearch) {
      tools.push({ googleSearch: {} });
    }
    
    const config: any = {
      tools,
      systemInstruction: "You are a helpful, empathetic nutrition and wellness coach named Maria. You speak Greek by default but can switch to English. Keep answers concise and encouraging."
    };

    if (useThinking) {
      // Thinking mode configuration for complex tasks
      config.thinkingConfig = { thinkingBudget: 10000 }; // Moderate budget for responsiveness
    }

    return ai.chats.create({
      model: modelId,
      config
    });
  },

  /**
   * Image Analysis (Vision) - General
   */
  analyzeImage: async (base64Image: string, mimeType: string, prompt: string) => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction: "Analyze the food image for nutritional content. Estimate calories and macros briefly."
      }
    });
    return response.text;
  },

  /**
   * Video Analysis
   */
  analyzeVideo: async (base64Video: string, mimeType: string, prompt: string) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
             { inlineData: { mimeType, data: base64Video } },
             { text: prompt }
          ]
        }
      });
      return response.text;
  },

  /**
   * Analyze Food Text to structured JSON
   */
  analyzeFoodText: async (text: string) => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Fast model is usually sufficient for text extraction
      contents: `Analyze this meal description: "${text}". Break it down into individual food items with estimated nutritional values. Return ONLY JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the food in Greek" },
                  amount: { type: Type.STRING, description: "Quantity estimation, e.g., '1 φέτα', '100g'" },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER, description: "In grams" },
                  carbs: { type: Type.NUMBER, description: "In grams" },
                  fat: { type: Type.NUMBER, description: "In grams" }
                },
                required: ["name", "amount", "calories", "protein", "carbs", "fat"]
              }
            }
          }
        }
      }
    });
    return response.text ? JSON.parse(response.text) : { items: [] };
  },

  /**
   * Analyze Food Image to structured JSON
   */
  analyzeFoodImage: async (base64Image: string, mimeType: string) => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Stronger model for vision
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: "Analyze this image. Identify all food items visible. Estimate portions and nutritional values. Return ONLY JSON." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the food in Greek" },
                  amount: { type: Type.STRING, description: "Quantity estimation, e.g., '1 μερίδα', '150g'" },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER, description: "In grams" },
                  carbs: { type: Type.NUMBER, description: "In grams" },
                  fat: { type: Type.NUMBER, description: "In grams" }
                },
                required: ["name", "amount", "calories", "protein", "carbs", "fat"]
              }
            }
          }
        }
      }
    });
    return response.text ? JSON.parse(response.text) : { items: [] };
  },

  /**
   * Analyze Eating Psychology
   */
  analyzeEatingPsychology: async (foodHistory: FoodEntry[]): Promise<PsychologyInsight> => {
    if (foodHistory.length === 0) {
      return {
        likes: ["Δεν υπάρχουν αρκετά δεδομένα ακόμα."],
        riskPatterns: [],
        healthySwaps: [],
        reflectionQuestion: "Ποιος είναι ο κύριος στόχος σου για αυτή την εβδομάδα;"
      };
    }

    // Summarize history for prompt
    const historySummary = foodHistory.slice(0, 10).map(e => 
      `${e.date.toLocaleDateString()} ${e.date.toLocaleTimeString()} - ${e.mealLabel}: ${e.items.map(i => i.name).join(', ')} (${e.totalCalories} kcal)`
    ).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a nutrition psychologist. Analyze these meal logs (in Greek context).
      Logs:
      ${historySummary}
      
      Identify patterns, likes, potential risks (e.g. late night snacking, high sugar), and suggest healthy swaps. Also provide one thoughtful reflection question in Greek.
      Return ONLY JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            likes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "What the user seems to enjoy" },
            riskPatterns: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Habits to watch out for" },
            healthySwaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific substitution ideas" },
            reflectionQuestion: { type: Type.STRING, description: "A coaching question in Greek" }
          },
          required: ["likes", "riskPatterns", "healthySwaps", "reflectionQuestion"]
        }
      }
    });

    return response.text ? JSON.parse(response.text) : {
       likes: [], riskPatterns: [], healthySwaps: [], reflectionQuestion: "Πώς ένιωσες με τα γεύματά σου σήμερα;"
    };
  },

  /**
   * Text-to-Speech
   */
  generateSpeech: async (text: string) => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio generated");
    return AudioUtils.base64ToUint8Array(base64Audio);
  },

  /**
   * Live API Connection Helper
   */
  connectLive: async (
    onAudioData: (buffer: AudioBuffer) => void,
    onTranscription: (user: string, model: string) => void,
    onError: (err: any) => void
  ) => {
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    let nextStartTime = 0;
    
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: () => console.log('Live session connected'),
        onmessage: async (message: LiveServerMessage) => {
          const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
             nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
             const audioBuffer = await AudioUtils.decodeAudioData(
               AudioUtils.base64ToUint8Array(base64Audio),
               outputAudioContext
             );
             
             onAudioData(audioBuffer);

             const source = outputAudioContext.createBufferSource();
             source.buffer = audioBuffer;
             source.connect(outputAudioContext.destination);
             source.start(nextStartTime);
             nextStartTime += audioBuffer.duration;
          }
        },
        onError: (e) => onError(e),
        onclose: () => console.log('Live session closed')
      },
      config: {
        responseModalities: [Modality.AUDIO],
        systemInstruction: "You are Maria, a warm and supportive nutrition coach speaking in Greek. You help the user track their diet and stay motivated.",
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
        }
      }
    });
  }
};
