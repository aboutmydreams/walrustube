import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to generate a catchy title and description based on keywords
export const generateVideoMetadata = async (keywords: string): Promise<{ title: string; description: string }> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing");
    return { title: "Untitled Video", description: "No description available." };
  }

  try {
    const model = ai.models;
    const prompt = `
      You are a creative assistant for a decentralized video platform called WalrusTube.
      Based on the following user-provided keywords or filename, generate a catchy, click-worthy video title and a concise, engaging description (max 2 sentences).
      
      Keywords: "${keywords}"

      Return ONLY a JSON object with this structure:
      {
        "title": "The Title",
        "description": "The Description"
      }
    `;

    const response = await model.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return { 
      title: keywords || "New Video", 
      description: "A cool video uploaded to the decentralized web." 
    };
  }
};