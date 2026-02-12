import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

// Helper to ensure we have a key for high-end models
const ensureApiKey = async (): Promise<string | undefined> => {
  // Check if the user has selected a key for high-end usage
  // Note: For gemini-3-pro-image-preview, we MUST use the user's selected key
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
    // We assume the key is injected into process.env.API_KEY by the platform after selection
    // In a real environment with this specific widget, the key becomes available.
  }
  return process.env.API_KEY;
};

export const createClient = async () => {
  await ensureApiKey();
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Chat Service
export const sendMessageToGemini = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
      systemInstruction: "You are a helpful assistant integrated into 'Ao Downloader'. You speak Thai primarily but can switch to English if asked. You are knowledgeable about media formats, video editing, and general topics.",
    }
  });

  return chat.sendMessageStream({ message });
};

// Image Generation Service
export const generateImage = async (prompt: string, size: ImageSize, aspectRatio: AspectRatio) => {
  // Must ensure key selection for Pro Image model
  const ai = await createClient(); 
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: size
      }
    }
  });
  
  // Extract image
  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) return null;

  for (const part of parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

// TTS Service
export const generateSpeech = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Puck' }, // 'Puck' is usually a good neutral voice
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
};

// Audio Decoding Helper
export const decodeAudio = (base64String: string) => {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};