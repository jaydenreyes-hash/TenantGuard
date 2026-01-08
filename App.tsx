
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Building2, 
  Droplets, 
  Hammer, 
  ArrowRight,
  ChevronDown,
  Info,
  MapPin,
  Sparkles,
  Home,
  LayoutGrid,
  Map as MapIcon,
  Sun,
  Moon,
  Filter,
  X,
  SlidersHorizontal,
  Navigation,
  ExternalLink,
  Zap
} from 'lucide-react';

import { Listing, TenantBrief, WeatherData, VibeCategory } from './types';
import { fetchListings, getSuggestions } from './services/apiService';
import { generateTenantBrief } from './services/aiService';
import { fetchWeather } from './services/weatherService';
import { getVibeFromLogic } from './services/vibeService';
import { THEMES } from './constants';

// Ensure Leaflet types are available via window
declare const L: any;

const RiskBadge = ({ type, label }: { type: 'green' | 'yellow' | 'red' | 'blue', label: string }) => {
  const styles = {
    green: 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-900/20',
    yellow: 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-900/20',
    red: 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-900/20',
    blue: 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/20'
  };
  return (
    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border backdrop-blur-md ${styles[type]}`}>
      {label}
    </span>
  );
};

const ListingCard: React.FC<{ listing: Listing; onAnalyze: (l: Listing) => void; isDarkMode: boolean }> = ({ listing, onAnalyze, isDarkMode }) => {
  const getStatusColor = (status: string) => {
    if (status === 'Stabilized') return 'green';
    if (status === 'Likely Stabilized') return 'blue';
    if (status === 'Market Rate') return 'red';
    return 'yellow';
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl overflow-hidden hover:shadow-2xl transition-all border group flex flex-col ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}
    >
      <div className="relative h-48 overflow-hidden shrink-0">
        <a href={listing.url} target="_blank" rel="noopener noreferrer" className="block w-full h-full cursor-pointer relative z-0">
          <img src={listing.imageUrl} alt={listing.address} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/10 transition-colors pointer-events-none" />
        </a>
        
        <div className="absolute top-3 left-3 flex gap-2 flex-wrap z-10 pointer-events-none">
          <RiskBadge type={getStatusColor(listing.stabilizationStatus) as any} label={listing.stabilizationStatus} />
          {listing.history.openViolations < 3 && <RiskBadge type="blue" label="Low Violation" />}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent pointer-events-none z-10">
          <p className="text-white font-black text-xl drop-shadow-md">${listing.price.toLocaleString()}/mo</p>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <a 
          href={listing.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={`block group/link mb-1 relative z-20 cursor-pointer ${isDarkMode ? 'text-white' : 'text-slate-800'}`}
        >
          <h3 className="font-bold text-lg truncate group-hover/link:underline flex items-center gap-2">
            {listing.address}
            <ExternalLink size={14} className="opacity-40 group-hover/link:opacity-100 transition-opacity text-blue-500" />
          </h3>
        </a>
        <p className={`text-sm flex items-center gap-1 mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          <MapPin size={14} className="shrink-0" /> {listing.neighborhood}, NY {listing.zip}
        </p>
        
        <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
          <span>{listing.bedrooms} Bed</span>
          <span>{listing.bathrooms} Bath</span>
          <span>{listing.sqft} SqFt</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5 mt-auto">
          <div className={`flex items-center gap-2 text-xs font-bold p-2.5 rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
            <Hammer size={14} className={listing.history.openViolations > 5 ? 'text-rose-500' : 'text-slate-400'} />
            <span>{listing.history.openViolations} Violations</span>
          </div>
          <div className={`flex items-center gap-2 text-xs font-bold p-2.5 rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
            <Droplets size={14} className={listing.risk.floodZone === 'High' ? 'text-blue-500' : 'text-slate-400'} />
            <span>{listing.risk.floodZone} Flood</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onAnalyze(listing); }}
            className={`flex-1 py-3.5 rounded-xl font-black flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md ${isDarkMode ? 'bg-white text-slate-950 hover:bg-slate-100' : 'bg-slate-950 text-white hover:bg-slate-800'}`}
          >
            <Sparkles size={18} />
            Risk Brief
          </button>
          <a 
            href={listing.url} 
            target="_blank" 
            rel="noopener noreferrer"
            title="Navigate to Source Listing"
            className={`p-3.5 rounded-xl border-2 flex items-center justify-center transition-all shadow-sm cursor-pointer ${isDarkMode ? 'border-slate-700 text-slate-400 hover:text-blue-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50'}`}
          >
            <ExternalLink size={20} />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

const MapView: React.FC<{ listings: Listing[]; onAnalyze: (l: Listing) => void; isDarkMode: boolean }> = ({ listings, onAnalyze, isDarkMode }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const center: [number, number] = listings.length > 0 
      ? [listings[0].coordinates[0], listings[0].coordinates[1]]
      : [40.7128, -74.0060];

    mapInstance.current = L.map(mapRef.current, { zoomControl: false }).setView(center, 12);

    const tileUrl = isDarkMode 
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    tileLayerRef.current = L.tileLayer(tileUrl, {
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(mapInstance.current);

    L.control.zoom({ position: 'bottomright' }).addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstance.current && tileLayerRef.current) {
      const tileUrl = isDarkMode 
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
      tileLayerRef.current.setUrl(tileUrl);
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (!mapInstance.current) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    listings.forEach(listing => {
      const marker = L.marker(listing.coordinates).addTo(mapInstance.current);
      markersRef.current.push(marker);
      
      const popupContent = document.createElement('div');
      popupContent.className = 'flex flex-col overflow-hidden rounded-xl';
      popupContent.innerHTML = `
        <div class="relative h-28 overflow-hidden">
          <img src="${listing.imageUrl}" class="w-full h-full object-cover" />
          <div class="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
             <p class="text-white font-black text-xs">$${listing.price.toLocaleString()}/mo</p>
          </div>
        </div>
        <div class="p-4 ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}">
          <p class="font-black truncate text-sm mb-3 uppercase tracking-tight">${listing.address}</p>
          <div class="flex gap-2">
            <button id="btn-${listing.id}" class="flex-1 ${isDarkMode ? 'bg-white text-slate-900' : 'bg-slate-950 text-white'} text-[10px] uppercase font-black py-2.5 rounded-lg active:scale-95 transition-all">Risk Brief</button>
            <a href="${listing.url}" target="_blank" rel="noopener noreferrer" class="px-3 border-2 ${isDarkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'} rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        className: 'custom-popup',
        maxWidth: 260,
        closeButton: false
      });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-${listing.id}`);
        if (btn) {
          btn.onclick = (e) => {
            e.stopPropagation();
            onAnalyze(listing);
          };
        }
      });
    });

    if (listings.length > 0) {
      const bounds = L.latLngBounds(listings.map(l => l.coordinates));
      mapInstance.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [listings, onAnalyze, isDarkMode]);

  return (
    <div className={`w-full h-[600px] rounded-3xl overflow-hidden relative border-4 ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-white bg-white shadow-2xl'}`}>
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
};

const VibeHeader = ({ weather, isDarkMode }: { weather: WeatherData | null, isDarkMode: boolean }) => {
  if (!weather) return null;
  const category = getVibeFromLogic(weather);
  const theme = THEMES[category];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative w-full p-10 rounded-[3rem] overflow-hidden mb-12 shadow-2xl border-4 ${isDarkMode ? 'border-slate-800' : 'border-white'}`}
    >
      <div className={`absolute inset-0 opacity-20 ${theme.themeColor}`} />
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-5xl drop-shadow-lg">{theme.emoji}</span>
            <div className={`px-4 py-1.5 rounded-full text-[12px] font-black uppercase tracking-[0.3em] ${theme.themeColor} text-white shadow-xl`}>
              Neighborhood Energy
            </div>
          </div>
          <h2 className={`text-5xl md:text-7xl font-black tracking-tighter mb-6 drop-shadow-sm ${isDarkMode ? 'text-white' : 'text-slate-950'}`}>
            {theme.title}
          </h2>
          <p className={`text-xl font-semibold max-w-xl leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>
            {theme.vibeText}
          </p>
        </div>
        <div className={`p-8 rounded-[2rem] border-2 shadow-2xl ${isDarkMode ? 'bg-slate-950/80 border-slate-700' : 'bg-white border-slate-100'} min-w-[280px]`}>
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-3 border-b pb-2">Tour Outfit Guide</p>
          <p className={`text-lg font-black leading-snug mb-6 ${isDarkMode ? 'text-white' : 'text-slate-950'}`}>{theme.outfitSuggestion}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-amber-500/10 p-2 rounded-xl">
                <Sun size={24} className="text-amber-500" />
              </div>
              <span className="font-black text-3xl">{weather.temp}°F</span>
            </div>
            <div className={`px-4 py-2 rounded-xl text-[12px] font-black uppercase tracking-wider ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              {weather.condition}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AnalysisModal = ({ listing, onClose, isDarkMode }: { listing: Listing, onClose: () => void, isDarkMode: boolean }) => {
  const [brief, setBrief] = useState<TenantBrief | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBrief = async () => {
      setLoading(true);
      const data = await generateTenantBrief(listing);
      setBrief(data);
      setLoading(false);
    };
    loadBrief();
  }, [listing]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className={`rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border-4 ${isDarkMode ? 'bg-slate-900 text-white border-slate-800' : 'bg-white text-slate-900 border-white'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className={`p-8 border-b flex justify-between items-center ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
          <div className="flex-1 pr-4">
            <span className={`text-[11px] font-black uppercase tracking-[0.3em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Intelligence Brief</span>
            <a href={listing.url} target="_blank" rel="noopener noreferrer" className="group/title block cursor-pointer">
              <h2 className="text-3xl font-black tracking-tight mt-1 group-hover/title:text-blue-500 transition-colors flex items-center gap-3">
                {listing.address}
                <ExternalLink size={20} className="opacity-0 group-hover/title:opacity-100" />
              </h2>
            </a>
          </div>
          <div className="flex gap-3">
            <a 
              href={listing.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className={`px-6 py-3 rounded-2xl transition-all flex items-center justify-center gap-2 font-black text-[10px] uppercase cursor-pointer ${isDarkMode ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-950 hover:bg-slate-800 text-white shadow-xl shadow-slate-950/20'}`}
            >
              GO TO LISTING <ExternalLink size={16} />
            </a>
            <button onClick={onClose} className={`p-3 rounded-2xl transition-all ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-white hover:bg-slate-100 text-slate-900 shadow-sm'}`}>
              <X size={28} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-6">
              <div className="relative">
                <Sparkles className="animate-spin text-slate-950 dark:text-white" size={64} />
                <div className="absolute inset-0 animate-pulse scale-150 bg-blue-500/20 rounded-full blur-2xl" />
              </div>
              <p className={`font-black uppercase tracking-widest animate-pulse ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Parsing Building Records...</p>
            </div>
          ) : brief && (
            <div className="space-y-10">
              <section>
                <div className={`flex items-center gap-3 mb-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  <Info size={24} />
                  <h3 className="text-xs font-black uppercase tracking-[0.2em]">The Bottom Line</h3>
                </div>
                <p className={`text-xl leading-relaxed font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  {brief.summary}
                </p>
              </section>

              <div className="grid md:grid-cols-2 gap-8">
                <section className="bg-rose-500/5 p-6 rounded-3xl border-2 border-rose-500/10">
                  <h3 className="flex items-center gap-3 text-rose-500 font-black uppercase tracking-widest text-xs mb-6">
                    <AlertTriangle size={20} /> Danger Zones
                  </h3>
                  <ul className="space-y-4">
                    {brief.redFlags.map((flag, i) => (
                      <li key={i} className="flex gap-4 text-sm font-bold leading-relaxed">
                        <div className="h-2 w-2 rounded-full bg-rose-500 mt-2 shrink-0 shadow-lg shadow-rose-500/40" />
                        {flag}
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-emerald-500/5 p-6 rounded-3xl border-2 border-emerald-500/10">
                  <h3 className="flex items-center gap-3 text-emerald-500 font-black uppercase tracking-widest text-xs mb-6">
                    <ShieldCheck size={20} /> Safe Bets
                  </h3>
                  <ul className="space-y-4">
                    {brief.greenFlags.map((flag, i) => (
                      <li key={i} className="flex gap-4 text-sm font-bold leading-relaxed">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 mt-2 shrink-0 shadow-lg shadow-emerald-500/40" />
                        {flag}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <section className={`rounded-[2rem] p-8 shadow-2xl border-4 ${isDarkMode ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-slate-900 text-white'}`}>
                <h3 className="flex items-center gap-3 font-black uppercase tracking-[0.3em] text-[10px] mb-6 text-white/70">
                  <ArrowRight size={20} /> Renter's Playbook
                </h3>
                <div className="space-y-5">
                  {brief.negotiationTips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-4">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-black shrink-0">{i+1}</div>
                      <p className="text-lg font-bold leading-snug">
                        {tip}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
        
        <div className={`p-8 border-t flex justify-center ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
          <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-slate-900/10 dark:bg-white/5 border border-slate-200 dark:border-white/10">
             <Zap size={14} className="text-blue-500" />
             <p className="text-[10px] uppercase tracking-widest font-black text-slate-500 dark:text-slate-400">
               Live AI Synthesis Mode Active
             </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [query, setQuery] = useState('');
  const [listings, setListings] = useState<Listing[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [filters, setFilters] = useState({
    maxPrice: 15000,
    minBeds: 0,
    stabilizedOnly: false,
    lowViolation: false
  });
  const [showFilters, setShowFilters] = useState(false);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleSearch = async (val?: string) => {
    const searchTerm = val !== undefined ? val : query;
    setLoading(true);
    setShowSuggestions(false);
    try {
      const results = await fetchListings(searchTerm);
      setListings(results);
      
      const area = searchTerm.split(',')[0] || "New York";
      const weatherData = await fetchWeather(area);
      setWeather(weatherData);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch("New York");
  }, []);

  useEffect(() => {
    const updateSuggestions = async () => {
      if (query.length > 1) {
        const results = await getSuggestions(query);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };
    const timer = setTimeout(updateSuggestions, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const filteredListings = useMemo(() => {
    return listings.filter(l => {
      const matchPrice = l.price <= filters.maxPrice;
      const matchBeds = l.bedrooms >= filters.minBeds;
      const matchStabilized = !filters.stabilizedOnly || l.stabilizationStatus.includes('Stabilized');
      const matchViolation = !filters.lowViolation || l.history.openViolations < 5;
      return matchPrice && matchBeds && matchStabilized && matchViolation;
    });
  }, [listings, filters]);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="flex flex-col gap-10 mb-20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className={`${isDarkMode ? 'bg-white text-slate-950' : 'bg-slate-950 text-white'} p-5 rounded-[2rem] shadow-2xl`}>
                <Building2 size={40} />
              </div>
              <div>
                <h1 className="text-5xl font-black tracking-tightest">TenantGuard</h1>
                <p className={`${isDarkMode ? 'text-slate-500' : 'text-slate-500'} font-black text-[12px] uppercase tracking-widest mt-1`}>Radical Transparency for Renters.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <button 
                onClick={toggleDarkMode}
                className={`p-5 rounded-3xl transition-all shadow-xl border-2 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-white border-white text-slate-600 hover:shadow-2xl active:scale-95'}`}
              >
                {isDarkMode ? <Sun size={28} /> : <Moon size={28} />}
              </button>
            </div>
          </div>

          <div className="w-full flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-5 relative z-[60]">
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="DROP A NEIGHBORHOOD OR ZIP..."
                  className={`w-full pl-16 pr-6 py-6 rounded-3xl border-4 transition-all outline-none font-black shadow-2xl text-xl placeholder:text-slate-300 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white focus:border-white' : 'bg-white border-white text-slate-950 focus:border-slate-950'}`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => query.length > 1 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={32} />
                
                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`absolute top-full left-0 right-0 mt-4 p-4 rounded-[2rem] border-4 shadow-3xl z-50 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-white'}`}
                    >
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setQuery(s);
                            handleSearch(s);
                          }}
                          className={`w-full text-left px-6 py-4 rounded-2xl flex items-center gap-4 transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-50 text-slate-950 font-bold'}`}
                        >
                          <Navigation size={20} className="text-blue-500" />
                          <span className="text-lg uppercase tracking-tight">{s}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-3 px-8 py-6 rounded-3xl font-black transition-all border-4 text-lg shadow-xl ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-white text-slate-600 hover:shadow-2xl'}`}
                >
                  <SlidersHorizontal size={24} />
                  FILTERS
                </button>
                <button 
                  onClick={() => handleSearch()}
                  className={`px-12 py-6 rounded-3xl font-black text-xl transition-all shadow-2xl active:scale-95 border-4 border-transparent ${isDarkMode ? 'bg-white text-slate-950 hover:bg-slate-100' : 'bg-slate-950 text-white hover:bg-slate-800'}`}
                >
                  GO
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className={`overflow-hidden rounded-3xl border-4 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-white shadow-2xl'}`}
                >
                  <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-10">
                    <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 border-b pb-2 flex justify-between">
                        Max Rent <span>${filters.maxPrice.toLocaleString()}</span>
                      </label>
                      <input 
                        type="range" 
                        min="1000" 
                        max="15000" 
                        step="500" 
                        value={filters.maxPrice}
                        onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
                        className="w-full h-3 bg-slate-200 rounded-full appearance-none cursor-pointer accent-slate-950 dark:accent-white"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 border-b pb-2">Min Bedrooms</label>
                      <div className="flex gap-2">
                        {[0, 1, 2, 3].map(n => (
                          <button 
                            key={n}
                            onClick={() => setFilters({...filters, minBeds: n})}
                            className={`flex-1 py-3 rounded-xl font-black text-sm border-4 transition-all ${filters.minBeds === n ? (isDarkMode ? 'bg-white border-white text-slate-950' : 'bg-slate-950 border-slate-950 text-white') : (isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-100 text-slate-400 hover:border-slate-200')}`}
                          >
                            {n === 0 ? "STUDIO" : n}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-end">
                      <button 
                        onClick={() => setFilters({...filters, stabilizedOnly: !filters.stabilizedOnly})}
                        className={`flex items-center gap-3 px-6 py-4 rounded-2xl border-4 font-black text-xs w-full transition-all shadow-sm ${filters.stabilizedOnly ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-500/20' : (isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-100 text-slate-400')}`}
                      >
                        <ShieldCheck size={20} /> STABILIZED ONLY
                      </button>
                    </div>
                    <div className="flex items-end">
                      <button 
                        onClick={() => setFilters({...filters, lowViolation: !filters.lowViolation})}
                        className={`flex items-center gap-3 px-6 py-4 rounded-2xl border-4 font-black text-xs w-full transition-all shadow-sm ${filters.lowViolation ? 'bg-blue-600 border-blue-500 text-white shadow-blue-500/20' : (isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-100 text-slate-400')}`}
                      >
                        <Hammer size={20} /> LOW VIOLATION ONLY
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <VibeHeader weather={weather} isDarkMode={isDarkMode} />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-slate-900' : 'bg-white shadow-sm'}`}>
               <Home size={24} className="text-slate-400" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight uppercase">
                {filteredListings.length} LISTINGS
              </h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Showing top curated results</p>
            </div>
            {loading && <div className={`ml-4 h-6 w-6 border-4 border-t-transparent animate-spin rounded-full ${isDarkMode ? 'border-white' : 'border-slate-950'}`} />}
          </div>

          <div className={`flex p-1.5 rounded-2xl border-4 shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-white'}`}>
            <button 
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${viewMode === 'grid' ? (isDarkMode ? 'bg-white text-slate-950 shadow-inner' : 'bg-slate-950 text-white shadow-lg') : 'text-slate-400 hover:text-slate-600'}`}
            >
              <LayoutGrid size={18} /> GRID
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${viewMode === 'map' ? (isDarkMode ? 'bg-white text-slate-950 shadow-inner' : 'bg-slate-950 text-white shadow-lg') : 'text-slate-400 hover:text-slate-600'}`}
            >
              <MapIcon size={18} /> MAP
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === 'grid' ? (
            <motion.div 
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10"
            >
              {filteredListings.map((listing) => (
                <ListingCard 
                  key={listing.id} 
                  listing={listing} 
                  onAnalyze={(l) => setSelectedListing(l)} 
                  isDarkMode={isDarkMode}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <MapView listings={filteredListings} onAnalyze={(l) => setSelectedListing(l)} isDarkMode={isDarkMode} />
            </motion.div>
          )}
        </AnimatePresence>

        {filteredListings.length === 0 && !loading && (
          <div className={`text-center py-32 rounded-[3rem] border-8 border-dashed flex flex-col items-center gap-6 ${isDarkMode ? 'bg-slate-900/50 border-slate-800 text-slate-700' : 'bg-slate-100 border-white text-slate-300'}`}>
            <div className="p-10 rounded-full border-4 border-current">
              <Search size={64} />
            </div>
            <p className="text-2xl font-black uppercase tracking-[0.2em]">Zero results found for your criteria.</p>
            <button 
              onClick={() => setFilters({maxPrice: 15000, minBeds: 0, stabilizedOnly: false, lowViolation: false})}
              className={`px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all border-4 ${isDarkMode ? 'bg-white text-slate-950 border-white' : 'bg-slate-950 text-white border-slate-950'}`}
            >
              Reset Filters
            </button>
          </div>
        )}

        <AnimatePresence>
          {selectedListing && (
            <AnalysisModal 
              listing={selectedListing} 
              onClose={() => setSelectedListing(null)} 
              isDarkMode={isDarkMode}
            />
          )}
        </AnimatePresence>

        <footer className="mt-40 pt-16 border-t-8 border-slate-100 dark:border-slate-900 text-center pb-20">
          <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.5em] mb-4">
            TENANTGUARD DATA ENGINE // VERSION 2.4.0
          </p>
          <div className="flex justify-center gap-8 text-slate-300 dark:text-slate-700">
             <Building2 size={24} />
             <ShieldCheck size={24} />
             <Droplets size={24} />
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
