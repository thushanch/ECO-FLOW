import { GoogleGenAI } from "@google/genai";
import { GameStats, WeatherState } from "../types";

// Initialize the Gemini API client
// NOTE: In a production app, these calls would go through a backend to protect the key.
// Using process.env.API_KEY as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAdvisorMessage = async (stats: GameStats, weather: WeatherState): Promise<string> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    You are the "City Planner", a wise and slightly sarcastic Civil Engineering expert in a game called "Eco-Flow".
    
    Current Game State:
    - Weather: ${weather}
    - Runoff (Q): ${stats.runoff.toFixed(1)} (High runoff is bad, causes floods)
    - Storage (Delta S): ${stats.waterStored.toFixed(1)}
    - Happiness: ${stats.happiness}%
    - Funds: $${stats.funds}

    Provide a ONE sentence tip or comment to the player. 
    If runoff is high (>50), panic slightly about flooding and suggest permeable surfaces.
    If happiness is low, mention the heat island effect.
    If money is low, warn about budget cuts.
    Keep it under 20 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "Keep watching the water levels, planner.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Communications offline. Rely on your training.";
  }
};

export const generateRandomEvent = async (turn: number): Promise<{ title: string; description: string; cost: number; waterChange: number }> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    Generate a random "Civil Engineering Crisis" event for a city simulation game.
    Examples: "Main Water Main Burst", "Illegal Dumping in River", "Federal Grant Approved".
    
    Return ONLY a JSON object with these keys:
    - title: string
    - description: string (short)
    - cost: number (negative for cost, positive for grant, range -2000 to +2000)
    - waterChange: number (negative for drought effect, positive for flood surge, range -50 to +50)
    
    Do not use Markdown. Just raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("No text response");
    return JSON.parse(text);
  } catch (error) {
    return {
        title: "Unexpected Maintenance",
        description: "A standard pump failure requires immediate repair.",
        cost: -500,
        waterChange: 10
    };
  }
};
