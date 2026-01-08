
import { VibeCategory, VibeInfo } from './types';

export const THEMES: Record<VibeCategory, VibeInfo> = {
  [VibeCategory.HEAT]: {
    title: "AIR FRYER MODE",
    subtitle: "Stay inside or melt.",
    themeColor: "bg-orange-600",
    accentColor: "text-orange-200",
    vibeText: "The sun is personally attacking everyone today. Hydraulic hydration is mandatory.",
    outfitSuggestion: "Linens or nothing. Basically a walk-in freezer is the only fashion choice.",
    emoji: "🔥"
  },
  [VibeCategory.COLD]: {
    title: "NARNIA VIBES",
    subtitle: "Your face will hurt.",
    themeColor: "bg-slate-900",
    accentColor: "text-cyan-400",
    vibeText: "Absolute zero energy. The air is spicy and frozen. Survival > Aesthetics.",
    outfitSuggestion: "Every layer you own. Puffers, thermals, and maybe a heated blanket as a cape.",
    emoji: "🥶"
  },
  [VibeCategory.HUMID]: {
    title: "FRIZZY HAIR ALERT",
    subtitle: "The air is basically soup.",
    themeColor: "bg-emerald-900",
    accentColor: "text-emerald-300",
    vibeText: "Walking outside feels like being hugged by a wet warm towel. Not in a good way.",
    outfitSuggestion: "Moisture-wicking techwear. Avoid anything that holds water.",
    emoji: "🧖"
  },
  [VibeCategory.WINDY]: {
    title: "CHAOTIC ENERGY",
    subtitle: "Umbrellas are useless.",
    themeColor: "bg-indigo-950",
    accentColor: "text-indigo-300",
    vibeText: "Nature is doing too much. Gravity is merely a suggestion for lightweight objects today.",
    outfitSuggestion: "Windbreakers with heavy-duty zippers. Tie your hair down.",
    emoji: "🌪️"
  },
  [VibeCategory.PERFECT]: {
    title: "MAIN CHARACTER ENERGY",
    subtitle: "Perfect lighting, perfect temp.",
    themeColor: "bg-zinc-900",
    accentColor: "text-lime-400",
    vibeText: "The universe is in a good mood. This is the weather they show in coming-of-age indie films.",
    outfitSuggestion: "High-end streetwear. Show off the kicks. The fit check is mandatory.",
    emoji: "✨"
  },
  [VibeCategory.STORM]: {
    title: "END OF DAYS",
    subtitle: "Main menu music vibes.",
    themeColor: "bg-zinc-950",
    accentColor: "text-red-500",
    vibeText: "God is rearranging the furniture. Stay inside and play Lofi beats while staring at the window.",
    outfitSuggestion: "Gore-Tex everything. Or just pajamas, because you shouldn't be out anyway.",
    emoji: "⛈️"
  },
  [VibeCategory.UNKNOWN]: {
    title: "VIBE LOADING...",
    subtitle: "Consulting the heavens.",
    themeColor: "bg-black",
    accentColor: "text-white",
    vibeText: "Searching for the frequency...",
    outfitSuggestion: "Wait for the ping.",
    emoji: "📡"
  }
};
