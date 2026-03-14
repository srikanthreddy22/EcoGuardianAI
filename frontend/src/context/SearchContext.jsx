import React, { createContext, useContext, useState, useEffect } from 'react';
import { environmentService } from '../services/api';
import { detectUserLocation } from '../services/locationService';
import { DEFAULT_LOCATION } from '../config/locationConfig';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResult, setSearchResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isDefaultLocation, setIsDefaultLocation] = useState(false);
    const [searchHistory, setSearchHistory] = useState(() => {
        const saved = localStorage.getItem('eco_search_history');
        return saved ? JSON.parse(saved) : ['Chennai', 'Delhi', 'Mumbai', 'Hyderabad', 'Bangalore'];
    });

    useEffect(() => {
        localStorage.setItem('eco_search_history', JSON.stringify(searchHistory));
    }, [searchHistory]);

    const [locationLoading, setLocationLoading] = useState(false);

    const handleSearch = async (city, coords = null) => {
        setLoading(true);
        setError(null);
        
        // Check if we are using default coordinates
        const usingDefault = coords && 
                           coords.lat === DEFAULT_LOCATION.latitude && 
                           coords.lon === DEFAULT_LOCATION.longitude;
        
        setIsDefaultLocation(!!usingDefault);

        if (usingDefault) {
            setError(`Using default environmental data for ${DEFAULT_LOCATION.city}, ${DEFAULT_LOCATION.district}.`);
        }

        try {
            console.log('📡 Fetching environmental data:', city || coords);
            // Use unified backend API for consistency
            const data = await environmentService.getCurrentData({ 
                city: city || (usingDefault ? DEFAULT_LOCATION.city : null), 
                lat: coords?.lat, 
                lon: coords?.lon 
            });
            
            const result = {
                city: usingDefault ? DEFAULT_LOCATION.city : (data.city || 'Unknown'),
                district: usingDefault ? DEFAULT_LOCATION.district : (data.district || ''),
                temperature: Math.round(data.temperature),
                humidity: data.humidity,
                windSpeed: data.windSpeed,
                condition: data.category,
                description: `Live status: ${data.category}`,
                icon: '01d',
                coords: {
                    lat: coords?.lat || 0,
                    lng: coords?.lon || 0
                },
                aqi: data.aqi,
                pm25: data.pm25,
                pm10: data.pm10,
                category: data.category
            };

            setSearchResult(result);
            if (result.city) setSearchQuery(result.city);

            // Update history if it's a city search and not the default fallback being forced
            if (city && !usingDefault) {
                setSearchHistory(prev => {
                    const filtered = prev.filter(item => item.toLowerCase() !== result.city.toLowerCase());
                    return [result.city, ...filtered].slice(0, 5);
                });
            }
            console.log('✅ Environmental data updated:', result.city);
        } catch (err) {
            console.error('❌ Search Error:', err.message);
            setError(`Intelligence Failure: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const detectLocation = () => {
        console.log('🌍 [%s] Geolocation requested...', new Date().toISOString());
        setLocationLoading(true);
        setError(null);

        detectUserLocation((lat, lon) => {
            setSearchQuery(''); 
            handleSearch(null, { lat, lon });
            setLocationLoading(false);
        });
    };

    return (
        <SearchContext.Provider value={{
            searchQuery,
            searchResult,
            loading,
            locationLoading,
            error,
            isDefaultLocation,
            searchHistory,
            handleSearch,
            detectLocation,
            setSearchQuery
        }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearch = () => {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return context;
};
