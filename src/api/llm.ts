import { GoogleGenAI, Type } from '@google/genai';
import { AnalysisResponse, LLMSettings } from '../types';

let aiInstance: GoogleGenAI | null = null;
let lastApiKey: string | undefined = undefined;

function getGeminiAI(customApiKey?: string) {
  const currentKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!aiInstance || currentKey !== lastApiKey) {
    if (!currentKey) {
      throw new Error("No API Key provided.");
    }
    aiInstance = new GoogleGenAI({ apiKey: currentKey });
    lastApiKey = currentKey;
  }
  return aiInstance;
}

export async function analyzeText(text: string, language: string, settings: LLMSettings): Promise<AnalysisResponse> {
  const hash = btoa(encodeURIComponent(text + language)).slice(0, 32);
  const cacheKey = `yomirun_cache_${hash}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached) as AnalysisResponse;
    } catch(e) {
      // Ignore parse error and proceed
    }
  }

  if (!navigator.onLine) {
    throw new Error("You are currently offline. Analysis requires an internet connection.");
  }

  const prompt = `
    Analyze the following Japanese text.
    Tokenize the text into logical words and grammar structures.
    For each token, provide its reading (if kanji), meaning in ${language}, part of speech, and its JLPT level (N5, N4, N3, N2, N1, or None).
    Also, identify any key grammar patterns used in the text that are helpful for learners. Explain them in ${language}.
    Finally, provide a natural ${language} translation of the entire text.
    
    Text snippet:
    "${text}"
  `;

  let responseText = "";

  if (settings.provider === 'gemini') {
    const ai = getGeminiAI(settings.apiKey);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tokens: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  surface: { type: Type.STRING, description: "The literal text segment" },
                  reading: { type: Type.STRING, description: "Furigana reading (only if contains kanji)" },
                  meaning: { type: Type.STRING, description: `Meaning in ${language} in this context` },
                  pos: { type: Type.STRING, description: "Part of speech (e.g., noun, verb, particle)" },
                  jlptLevel: { type: Type.STRING, description: "JLPT level (e.g., N5, N4, N3, N2, N1) or None" },
                  explanation: { type: Type.STRING, description: "Brief explanation if complex" }
                },
                required: ["surface"]
              }
            },
            grammarPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pattern: { type: Type.STRING, description: "The grammar pattern (e.g., 〜から〜まで)" },
                  meaning: { type: Type.STRING, description: `Meaning in ${language}` },
                  explanation: { type: Type.STRING, description: `How it works in this context, in ${language}` },
                  jlptLevel: { type: Type.STRING, description: "JLPT level" }
                },
                required: ["pattern", "meaning", "explanation", "jlptLevel"]
              }
            },
            translation: {
              type: Type.STRING,
              description: `A natural ${language} translation of the text.`
            }
          },
          required: ["tokens", "grammarPoints", "translation"]
        }
      }
    });

    responseText = response.text?.trim() || "{}";
  } else {
    // OpenAI Compatibility Layer
    if (!settings.apiKey) {
      throw new Error("OpenAI-compatible API requires an API key.");
    }
    const res = await fetch(`${settings.baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: settings.model || "gpt-4o-mini",
        messages: [{ role: "system", content: "You are a helpful assistant that outputs strictly JSON. Use the schema described in the user prompt." }, { role: "user", content: prompt + `\n\nReturn the result strictly as a JSON object matching this structure: {"tokens": [{"surface": "...", "reading": "...", "meaning": "...", "pos": "...", "jlptLevel": "..."}], "grammarPoints": [{"pattern": "...", "meaning": "...", "explanation": "...", "jlptLevel": "..."}], "translation": "..."}` }],
        response_format: { type: "json_object" }
      })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(`API Error: ${res.statusText} - ${errorData.error?.message || ''}`);
    }

    const data = await res.json();
    responseText = data.choices[0]?.message?.content || "{}";
  }

  try {
    const cleanedText = responseText.replace(/\`\`\`json\\n?|\\n?\`\`\`/g, '').trim();
    const result = JSON.parse(cleanedText) as AnalysisResponse;
    localStorage.setItem(cacheKey, JSON.stringify(result));
    return result;
  } catch (error) {
    console.error("Failed to parse analysis:", error);
    throw new Error("Invalid response format from AI.");
  }
}
