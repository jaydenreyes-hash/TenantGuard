
import { WeatherData } from '../types';

// Using a demo-friendly public API key or placeholder. 
// In a real app, this would be an environment variable.
const API_KEY = '895284fb2d2c1d87c467645196f47158'; // Public demo key

export const fetchWeather = async (city: string): Promise<WeatherData> => {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=imperial`
    );
    
    if (!response.ok) {
      throw new Error('City not found. The vibe is... missing.');
    }

    const data = await response.json();

    return {
      city: data.name,
      temp: Math.round(data.main.temp),
      condition: data.weather[0].main,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
    };
  } catch (error) {
    console.error("Weather fetch failed", error);
    throw error;
  }
};

export const fetchWeatherByCoords = async (lat: number, lon: number): Promise<WeatherData> => {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=imperial`
    );
    
    if (!response.ok) {
      throw new Error('Position lost. The vibe is drifting.');
    }

    const data = await response.json();

    return {
      city: data.name,
      temp: Math.round(data.main.temp),
      condition: data.weather[0].main,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
    };
  } catch (error) {
    console.error("Coords weather fetch failed", error);
    throw error;
  }
};
