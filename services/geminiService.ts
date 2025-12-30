
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GroundingChunk } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using a placeholder. The app will not function correctly without a valid API key.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || " " });

export const analyzeTextWithGrounding = async (prompt: string): Promise<{ text: string, sources: GroundingChunk[] }> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on current, up-to-date information, answer the following question about cancer symptoms or pathways: "${prompt}"`,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const text = response.text;
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        
        return { text, sources: sources.filter(s => s.web) };

    } catch (error) {
        console.error("Error analyzing text with grounding:", error);
        throw new Error("Failed to get a response from the AI. Please check your connection or API key.");
    }
};


const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

export const analyzeImage = async (prompt: string, image: File): Promise<string> => {
    try {
        const imagePart = await fileToGenerativePart(image);
        
        const systemInstruction = "You are a helpful assistant analyzing an image in a health context. You MUST begin your response with a clear, bolded disclaimer: **This is not a medical diagnosis. Please consult a healthcare professional for any health concerns.** After the disclaimer, provide a descriptive analysis of the image based on the user's prompt.";

        const contents = { 
            parts: [
                { text: prompt },
                imagePart
            ] 
        };

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error("Failed to analyze the image. The file might be unsupported or there could be a network issue.");
    }
};
