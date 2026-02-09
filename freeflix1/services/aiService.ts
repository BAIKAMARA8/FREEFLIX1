
import { GoogleGenAI } from "@google/genai";

export const getMovieAIInsight = async (movieTitle: string, overview: string) => {
  // Initializing inside the function to ensure process.env.API_KEY is available and fresh
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const prompt = `Provide a short, punchy, Netflix-style "Why you should watch" summary for the movie "${movieTitle}". 
    Overview: ${overview}. Keep it under 150 characters.`;

    // Fix: Using simplified contents parameter for string-only input following SDK recommendations
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    // Fix: Accessing the .text property directly as recommended (do not use .text())
    return response.text?.trim() || "A cinematic journey you won't want to miss.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    // Return a default fallback so the UI remains clean
    return "A highly recommended cinematic masterpiece for your watchlist.";
  }
};
