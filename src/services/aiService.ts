import { GoogleGenAI, Type } from "@google/genai";
import { models } from "../lib/ai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function translateWordAI(word: string, targetLang: string = "Uzbek") {
  const result = await ai.models.generateContent({
    model: models.flash,
    contents: `Translate the word "${word}" to ${targetLang}. Provide the translation, a brief explanation, and 2 example sentences in both languages. Return in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translation: { type: Type.STRING },
          explanation: { type: Type.STRING },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                translated: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse(result.text);
}

export async function getQuizQuestionAI(word: string) {
  const result = await ai.models.generateContent({
    model: models.flash,
    contents: `Create a multiple-choice quiz question for the word "${word}". Include the question, 4 options, and the correct answer index (0-3). Return in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.NUMBER },
        },
      },
    },
  });

  return JSON.parse(result.text);
}

export async function chatWithAssistant(message: string, history: { role: string; parts: string }[]) {
  const chat = ai.chats.create({
    model: models.flash,
    config: {
      systemInstruction: "Siz LexiAI deb nomlangan aqlli lug'at yordamchisisiz. Foydalanuvchilarga tillarni o'rganishda, so'zlarni tarjima qilishda va grammatikani tushunishda yordam berasiz. Javoblaringiz doimo do'stona va yordam berishga tayyor bo'lishi kerak.",
    },
  });

  const result = await chat.sendMessage({
    message: message,
  });

  return result.text;
}
