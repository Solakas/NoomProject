
import { GoogleGenAI, Modality, LiveServerMessage, GenerateContentResponse, Type } from "@google/genai";
import { AudioUtils } from "./audio";
import { FoodEntry, PsychologyInsight, RecipeSuggestion } from "../types";

// Access API Key safely
const API_KEY = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const GeminiService = {
  /**
   * Text Chat with Search Grounding and Thinking Mode
   */
  createChat: (
    modelId: string = 'gemini-2.5-flash', 
    useSearch: boolean = false, 
    useThinking: boolean = false,
    userContext: string = ''
  ) => {
    const tools: any[] = [];
    if (useSearch) {
      tools.push({ googleSearch: {} });
    }
    
    const config: any = {
      tools,
      systemInstruction: `You are a helpful, empathetic nutrition and wellness coach named Maria. You speak Greek by default but can switch to English. Keep answers concise and encouraging.
      
      IMPORTANT USER CONTEXT (Use this to personalize advice):
      ${userContext}
      
      Always tailor your responses to the user's specific calorie goals, remaining budget, and macronutrient needs described above.`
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
      model: 'gemini-2.5-flash', // Optimized for speed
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
        model: 'gemini-2.5-flash', // Optimized for speed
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
      model: 'gemini-flash-lite-latest', // Ultra-fast model for parsing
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
      model: 'gemini-2.5-flash', // Optimized for speed (Vision)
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
   * Lookup Product by Barcode using Search Grounding
   */
  lookupBarcode: async (barcode: string) => {
     // We use gemini-2.5-flash for speed, but with Google Search tool enabled to find the product
     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Identify the food product with barcode: ${barcode}. Find its nutritional information for a standard serving.
        Output the details in Greek.`,
        config: {
            tools: [{ googleSearch: {} }],
            systemInstruction: "You are a nutrition assistant. Find the product and its nutrition facts."
        }
     });

     // After getting the search result (text), we parse it into our JSON structure using a second lightweight call
     const textResult = response.text;
     
     const jsonResponse = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest', // Use Lite for pure text extraction
        contents: `Extract food item details from this text: "${textResult}". Return ONLY JSON matching the schema.`,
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
                        amount: { type: Type.STRING, description: "Serving size found, e.g. '100g'" },
                        calories: { type: Type.NUMBER },
                        protein: { type: Type.NUMBER },
                        carbs: { type: Type.NUMBER },
                        fat: { type: Type.NUMBER }
                      },
                      required: ["name", "amount", "calories", "protein", "carbs", "fat"]
                    }
                  }
                }
            }
        }
     });

     return jsonResponse.text ? JSON.parse(jsonResponse.text) : { items: [] };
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
   * Recipe Assistant - Suggest Recipes based on ingredients
   */
  suggestRecipes: async (
    input: { text?: string; base64Image?: string; mimeType?: string },
    constraints: { time?: number; equipment?: string[] },
    caloriesRemaining: number
  ): Promise<RecipeSuggestion[]> => {
    
    const parts: any[] = [];
    
    if (input.base64Image && input.mimeType) {
      parts.push({ inlineData: { mimeType: input.mimeType, data: input.base64Image } });
      parts.push({ text: "Identify the ingredients in this image." });
    } else if (input.text) {
      parts.push({ text: `I have these ingredients: ${input.text}` });
    }

    const prompt = `
      Act as a Greek nutritionist. Suggest 3 simple, beginner-friendly recipes using the provided ingredients and common pantry staples (oil, salt, herbs).
      
      Context:
      - Remaining Daily Calories: ${caloriesRemaining} kcal.
      - Max Time: ${constraints.time ? constraints.time + ' minutes' : 'No limit'}.
      - Available Equipment: ${constraints.equipment?.join(', ') || 'Basic kitchen'}.

      Requirements:
      1. Output in Greek language.
      2. Suggest "Smart Substitutions" to lower calories (e.g. yogurt instead of cream).
      3. Estimate calories per serving.
      4. Keep steps simple and concise.
      5. Return valid JSON matching the schema.
    `;
    
    parts.push({ text: prompt });

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash', // Use Flash for speed
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                 recipes: {
                    type: Type.ARRAY,
                    items: {
                       type: Type.OBJECT,
                       properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                          prepTime: { type: Type.NUMBER },
                          difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] },
                          caloriesPerServing: { type: Type.NUMBER },
                          servings: { type: Type.NUMBER },
                          macrosPerServing: {
                             type: Type.OBJECT,
                             properties: { protein: { type: Type.NUMBER }, carbs: { type: Type.NUMBER }, fat: { type: Type.NUMBER } },
                             required: ["protein", "carbs", "fat"]
                          },
                          substitutions: {
                              type: Type.ARRAY,
                              items: {
                                 type: Type.OBJECT,
                                 properties: {
                                    original: { type: Type.STRING },
                                    replacement: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    caloriesDelta: { type: Type.NUMBER }
                                 },
                                 required: ["original", "replacement", "description", "caloriesDelta"]
                              }
                          },
                          equipment: { type: Type.ARRAY, items: { type: Type.STRING } }
                       },
                       required: ["id", "title", "description", "ingredients", "steps", "prepTime", "difficulty", "caloriesPerServing", "servings", "macrosPerServing", "substitutions", "equipment"]
                    }
                 }
              },
              required: ["recipes"]
            }
          }
        });

        return response.text ? JSON.parse(response.text).recipes : [];
    } catch (e) {
        console.error("Recipe generation failed", e);
        return [];
    }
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
