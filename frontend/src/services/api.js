import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const environmentService = {
    getCurrentData: async (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.city) queryParams.append('city', params.city);
        if (params.map) queryParams.append('map', 'true');
        if (params.lat) queryParams.append('lat', params.lat);
        if (params.lon) queryParams.append('lon', params.lon);
        
        const url = `${API_BASE_URL}/environment/current${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        const response = await axios.get(url);
        return response.data;
    },
    getPredictions: async (locationId) => {
        const response = await axios.get(`${API_BASE_URL}/environment/prediction/${locationId}`);
        return response.data;
    }
};

export const reportService = {
    submit: async (reportData) => {
        const response = await axios.post(`${API_BASE_URL}/reports`, reportData);
        return response.data;
    },
    getAll: async () => {
        const response = await axios.get(`${API_BASE_URL}/reports`);
        return response.data;
    }
};

export const ecoService = {
    getLeaderboard: async () => {
        const response = await axios.get(`${API_BASE_URL}/ecoscore`);
        return response.data;
    }
};

export const routingService = {
    findRoute: async (origin, destination) => {
        const response = await axios.post(`${API_BASE_URL}/routing/find-route`, { origin, destination });
        return response.data;
    }
};
export const weatherService = {
    getWeather: async (city) => {
        try {
            const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
            if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
                throw new Error('OpenWeather API Key is missing or invalid in .env');
            }
            console.log(`[WeatherService] Fetching ${city}...`);
            const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
            return response.data;
        } catch (error) {
            const msg = error.response?.data?.message || error.message;
            console.error('[WeatherService] Error:', msg);
            throw new Error(msg);
        }
    },
    getWeatherByCoords: async (lat, lon) => {
        try {
            const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
            if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
                throw new Error('OpenWeather API Key is missing or invalid in .env');
            }
            console.log(`[WeatherService] Fetching by coords: ${lat}, ${lon}...`);
            const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
            return response.data;
        } catch (error) {
            const msg = error.response?.data?.message || error.message;
            console.error('[WeatherService] Coords Error:', msg);
            throw new Error(msg);
        }
    },
    getCitySuggestions: async (query) => {
        try {
            const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
            if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
                throw new Error('OpenWeather API Key is missing or invalid in .env');
            }
            const response = await axios.get(`https://api.openweathermap.org/geo/1.0/direct?q=${query},IN&limit=5&appid=${apiKey}`);
            return response.data;
        } catch (error) {
            console.error('[WeatherService] Geocoding Error:', error.message);
            return [];
        }
    },
    getAQI: async (lat, lon) => {
        try {
            const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim();
            if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
                throw new Error('OpenWeather API Key is missing or invalid in .env');
            }
            const response = await axios.get(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`);
            return response.data;
        } catch (error) {
            console.error('[WeatherService] AQI Error:', error.message);
            return null;
        }
    },
    getWAQI: async (lat, lon) => {
        try {
            const token = import.meta.env.VITE_WAQI_TOKEN?.trim();
            if (!token) {
                return null;
            }
            const response = await axios.get(`https://api.waqi.info/feed/geo:${lat};${lon}/?token=${token}`);
            if (response.data.status === 'ok') {
                return response.data.data.aqi;
            }
            return null;
        } catch (error) {
            console.error('[WeatherService] WAQI Error:', error.message);
            return null;
        }
    },
    getAQIByCity: async (city) => {
        try {
            const token = import.meta.env.VITE_WAQI_TOKEN?.trim();
            if (!token) {
                return null;
            }
            const response = await axios.get(`https://api.waqi.info/feed/${city}/?token=${token}`);
            if (response.data.status === 'ok') {
                return response.data.data.aqi;
            }
            return null;
        } catch (error) {
            console.error('[WeatherService] AQI City Error:', error.message);
            return null;
        }
    }
};

export const chatbotService = {
    sendMessage: async (message, cityData) => {
        const response = await axios.post(`${API_BASE_URL}/chatbot`, { message, cityData });
        return response.data;
    }
};
