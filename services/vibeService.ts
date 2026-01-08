
import { GoogleGenAI } from "@google/genai";
import { WeatherData, VibeCategory } from '../types';

export const getVibeFromLogic = (weather: WeatherData): VibeCategory => {
  if (weather.condition.toLowerCase().includes('storm') || weather.condition.toLowerCase().includes('thunder')) return VibeCategory.STORM;
  if (weather.temp > 85) return VibeCategory.HEAT;
  if (weather.temp < 35) return VibeCategory.COLD;
  if (weather.windSpeed > 20) return VibeCategory.WINDY;
  if (weather.humidity > 80) return VibeCategory.HUMID;
  if (weather.temp > 65 && weather.temp < 80) return VibeCategory.PERFECT;
  return VibeCategory.PERFECT;
};

export const generateAIVibe = async (weather: WeatherData) => {
  // If API KEY is missing, we fall back to logic-only (handled in UI)
  if (!process.env.API_KEY) return null;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Based on this weather data:
    City: ${weather.city}
    Temp: ${weather.temp}°F
    Condition: ${weather.condition}
    Humidity: ${weather.humidity}%
    Wind: ${weather.windSpeed}mph

    Generate a "Lifestyle Vibe" in JSON format.
    Tone: Streetwear brand, witty, bold, Gen-Z/Alpha slang mixed with high-end fashion critique.
    Schema:
    {
      "title": "A short bold title like 'AIR FRYER MODE'",
      "subtitle": "A witty one-liner",
      "vibeText": "A paragraph explaining the energy of the day",
      "outfitSuggestion": "Specific fashion advice"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Vibe generation failed", error);
    return null;
  }
};
