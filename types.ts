
export enum VibeCategory {
  HEAT = 'HEAT',
  COLD = 'COLD',
  HUMID = 'HUMID',
  WINDY = 'WINDY',
  PERFECT = 'PERFECT',
  STORM = 'STORM',
  UNKNOWN = 'UNKNOWN',
}

export interface VibeInfo {
  title: string;
  subtitle: string;
  themeColor: string;
  accentColor: string;
  vibeText: string;
  outfitSuggestion: string;
  emoji: string;
}

export interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  description: string;
}

export interface BuildingHistory {
  yearBuilt: number;
  openViolations: number;
  complaintsPastYear: number;
  lastInspectionDate: string;
  constructionType: string;
}

export interface EnvironmentalRisk {
  floodZone: 'Low' | 'Moderate' | 'High';
  heatRisk: 'Low' | 'Moderate' | 'High';
  airQualityIndex: number;
}

export interface Listing {
  id: string;
  address: string;
  neighborhood: string;
  zip: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  stabilizationStatus: 'Stabilized' | 'Market Rate' | 'Likely Stabilized' | 'Unknown';
  history: BuildingHistory;
  risk: EnvironmentalRisk;
  source: string;
  imageUrl: string;
  url: string; // New field for external links
  coordinates: [number, number]; // [lat, lng]
}

export interface TenantBrief {
  summary: string;
  redFlags: string[];
  greenFlags: string[];
  negotiationTips: string[];
}
