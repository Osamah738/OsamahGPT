
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ModelType } from "../types";

// Note: process.env.API_KEY is pre-configured in this environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTextStream = async (
  prompt: string,
  history: { role: string; parts: { text: string }[] }[],
  onChunk: (text: string) => void
) => {
  try {
    const chat = ai.chats.create({
      model: ModelType.TEXT,
      config: {
        systemInstruction: "You are a helpful, intelligent AI assistant. Provide detailed, accurate, and concise answers. Format code blocks using markdown.",
      },
    });

    // Note: The history sent to Gemini API uses 'user' and 'model' as roles
    const responseStream = await chat.sendMessageStream({ message: prompt });
    
    let fullText = "";
    for await (const chunk of responseStream) {
      const text = (chunk as GenerateContentResponse).text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Error in generateTextStream:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: ModelType.IMAGE,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error in generateImage:", error);
    throw error;
  }
};
