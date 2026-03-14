import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Globe, X, History, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { motion, AnimatePresence } from 'framer-motion';
import { weatherService } from '../services/api';
import indianCities from '../data/indianCities.json';
import Fuse from 'fuse.js';

const TopNavbar = () => {
    const { user } = useAuth();
    const { handleSearch, searchHistory, loading } = useSearch();
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const searchRef = useRef(null);

    // Initialize Fuse.js
    const fuse = useRef(new Fuse(indianCities, {
        keys: ['city', 'state'],
        threshold: 0.3,
        distance: 100
    })).current;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchSuggestions = useCallback((query) => {
        if (query.length < 1) {
            setSuggestions([]);
            return;
        }
        setLoadingSuggestions(true);
        try {
            const results = fuse.search(query).slice(0, 5);
            const formatted = results.map(r => ({
                name: r.item.city,
                state: r.item.state,
                country: 'IN'
            }));
            setSuggestions(formatted);
        } catch (error) {
            console.error('Failed to fetch suggestions:', error);
            setSuggestions([]);
        } finally {
            setLoadingSuggestions(false);
        }
    }, [fuse]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputValue.trim()) {
                fetchSuggestions(inputValue.trim());
            } else {
                setSuggestions([]);
            }
        }, 400); // 400ms debounce

        return () => clearTimeout(timer);
    }, [inputValue, fetchSuggestions]);

    const onSearch = (e) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            handleSearch(inputValue.trim());
            setShowDropdown(false);
        }
    };

    const handleSuggestionClick = (suggestion) => {
        const cityName = `${suggestion.name}, ${suggestion.state}`;
        setInputValue(cityName);
        handleSearch(suggestion.name);
        setShowDropdown(false);
    };

    const handleHistoryClick = (city) => {
        setInputValue(city);
        handleSearch(city);
        setShowDropdown(false);
    };

    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setCurrentTime(
                now.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit"
                })
            );
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <header className="h-20 glass-panel mx-8 mt-6 px-8 flex items-center justify-between rounded-3xl z-40 flex-shrink-0 border border-white/5">
            <div className="flex-1 max-w-xl relative" ref={searchRef}>
                <div className="relative group">
                    <Search className={`absolute left-4 top-3 transition-colors ${loading ? 'text-emerald-400 animate-pulse' : 'text-slate-500 group-focus-within:text-emerald-400'}`} size={20} />
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            setShowDropdown(true);
                        }}
                        onKeyDown={onSearch}
                        onFocus={() => setShowDropdown(true)}
                        placeholder={loading ? "Fetching environmental intelligence..." : "Search city (e.g. London, Tokyo)..."}
                        className="w-full bg-black/20 border border-white/5 rounded-2xl py-2.5 pl-12 pr-10 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                    />
                    {inputValue && (
                        <button
                            onClick={() => {
                                setInputValue('');
                                setSuggestions([]);
                            }}
                            className="absolute right-4 top-3 text-slate-500 hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <AnimatePresence>
                    {showDropdown && (inputValue.trim() || searchHistory.length > 0) && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-full left-0 w-full mt-2 bg-slate-900/95 backdrop-blur-lg border border-slate-700 rounded-xl shadow-2xl z-50 py-2 max-h-60 overflow-y-auto"
                        >
                            {loadingSuggestions ? (
                                <div className="px-4 py-4 text-sm text-slate-400 flex items-center gap-3">
                                    <Loader2 size={16} className="animate-spin text-emerald-400" />
                                    <span className="font-medium">Searching cities...</span>
                                </div>
                            ) : inputValue.trim() && suggestions.filter(s => s.country === 'IN').length === 0 ? (
                                <div className="px-4 py-4 text-sm text-slate-500 flex items-center gap-3">
                                    <X size={16} />
                                    <span>No matching Indian cities found</span>
                                </div>
                            ) : (
                                <>
                                    {suggestions.filter(s => s.country === 'IN').length > 0 && (
                                        <div className="pb-2">
                                            <p className="px-4 py-2 text-[10px] font-black text-emerald-500/70 uppercase tracking-widest flex items-center gap-2">
                                                <MapPin size={12} /> Suggestions
                                            </p>
                                            {suggestions
                                                .filter(s => s.country === 'IN')
                                                .map((suggestion, idx) => (
                                                    <button
                                                        key={`suggestion-${idx}`}
                                                        onClick={() => handleSuggestionClick(suggestion)}
                                                        className="w-full text-left px-4 py-3 text-sm text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition-all flex items-center justify-between group cursor-pointer"
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">{suggestion.name}</span>
                                                            <span className="text-[10px] text-slate-400">{suggestion.state}, India</span>
                                                        </div>
                                                        <Search size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                                                    </button>
                                                ))}
                                        </div>
                                    )}

                                    {searchHistory.length > 0 && (
                                        <div className={suggestions.length > 0 ? "border-t border-white/10 pt-2" : ""}>
                                            <p className="px-4 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                                <History size={12} /> Recent Extractions
                                            </p>
                                            {searchHistory.map((city, idx) => (
                                                <button
                                                    key={`history-${idx}`}
                                                    onClick={() => handleHistoryClick(city)}
                                                    className="w-full text-left px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-all flex items-center justify-between group cursor-pointer"
                                                >
                                                    {city}
                                                    <Search size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex items-center gap-6">
                <div className="text-green-400 font-semibold">
                    EcoGuardian AI Monitoring
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                    <Globe size={16} className="text-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Global Status: Optimal</span>
                </div>

                <div className="flex items-center gap-4 border-l border-white/10 pl-6">
                    <div className="text-emerald-400 font-semibold text-sm tracking-wider bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 min-w-[100px] text-center">
                        {currentTime}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopNavbar;
