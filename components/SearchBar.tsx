
import React, { useState } from 'react';
import { Search, MapPin } from 'lucide-react';

interface SearchBarProps {
  onSearch: (city: string) => void;
  onLocate: () => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onLocate, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-10">
      <form onSubmit={handleSubmit} className="relative group">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="WHERE YOU AT?"
          className="w-full bg-white/5 border-2 border-white/10 focus:border-white/40 transition-all outline-none rounded-full px-14 py-4 text-white text-lg placeholder:text-white/30 uppercase font-display tracking-widest"
        />
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors" size={24} />
        
        <button
          type="button"
          onClick={onLocate}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-all"
          title="Detect Location"
        >
          <MapPin size={24} />
        </button>

        {isLoading && (
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-pulse" />
        )}
      </form>
    </div>
  );
};

export default SearchBar;
