
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { MODEL_CHAT, MODEL_VISION, MODEL_TTS, SYSTEM_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const createChat = () => {
  return ai.chats.create({
    model: MODEL_CHAT,
    config: { systemInstruction: SYSTEM_PROMPT }
  });
};

export const analyzeImage = async (data: string, mimeType: string, prompt: string) => {
  const response = await ai.models.generateContent({
    model: MODEL_VISION,
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: prompt }
      ]
    }
  });
  return response.text;
};

export const synthesizeSpeech = async (text: string, voiceName: string) => {
  const response = await ai.models.generateContent({
    model: MODEL_TTS,
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName } }
      }
    }
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};
