
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getResumeSuggestions = async (content: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `Analyze this resume section and provide specific, professional improvements to make it more impactful for a modern tech job: \n\n${content}`,
    config: {
      temperature: 0.7,
      systemInstruction: "You are an expert HR recruiter and resume consultant."
    }
  });
  return response.text;
};

export const getCareerAdvice = async (message: string, history: any[]) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-2.0-flash-exp',
    config: {
      systemInstruction: "You are a professional career coach specializing in the tech industry. Provide concise, actionable advice."
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

