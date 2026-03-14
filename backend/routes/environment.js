import express from 'express';
const router = express.Router();
import EnvironmentalData from '../models/EnvironmentalData.js';
import axios from 'axios';
import { getEnvironmentData } from '../services/environmentService.js';

// India Geographic Range
const INDIA_BOUNDS = {
    latMin: 8,
    latMax: 37,
    lngMin: 68,
    lngMax: 97
};

// Major cities to always include with markers
const majorCities = [
    { location: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { location: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { location: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { location: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    { location: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { location: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { location: 'Pune', lat: 18.5204, lng: 73.8567 },
    { location: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
];

// Get current environmental data
router.get('/current', async (req, res) => {
    try {
        const { city, map, lat, lon } = req.query;

        // If specifically requested for map/stations, use existing station logic
        if (map === 'true') {
            const CACHE_LIMIT_MS = 2 * 60 * 60 * 1000; // 2 hours cache
            const lastData = await EnvironmentalData.findOne().sort({ timestamp: -1 });

            if (lastData && (new Date() - new Date(lastData.timestamp) < CACHE_LIMIT_MS)) {
                const allData = await EnvironmentalData.find({
                    timestamp: { $gte: new Date(Date.now() - CACHE_LIMIT_MS) }
                });
                if (allData.length > 50) return res.json(allData);
            }

            const AQI_API_KEY = process.env.AQI_API_KEY;
            if (!AQI_API_KEY || AQI_API_KEY.length < 10) {
                // Mock data fallback
                const mockData = majorCities.map(city => ({
                    ...city,
                    aqi: 40 + Math.floor(Math.random() * 200),
                    temp: 26 + Math.floor(Math.random() * 8),
                    humidity: 50 + Math.floor(Math.random() * 20),
                    coordinates: { lat: city.lat, lng: city.lng },
                    timestamp: new Date()
                }));
                return res.json(mockData);
            }

            const bounds = `${INDIA_BOUNDS.latMin},${INDIA_BOUNDS.lngMin},${INDIA_BOUNDS.latMax},${INDIA_BOUNDS.lngMax}`;
            const response = await axios.get(`https://api.waqi.info/v2/map/bounds/`, {
                params: { latlng: bounds, token: AQI_API_KEY }
            });

            if (response.data.status === 'ok') {
                const stations = response.data.data;
                const freshData = stations.map(s => {
                    const aqiVal = parseInt(s.aqi);
                    if (isNaN(aqiVal)) return null;
                    return {
                        location: s.station.name,
                        aqi: aqiVal,
                        temp: 24 + Math.floor(Math.random() * 10),
                        humidity: 40 + Math.floor(Math.random() * 40),
                        coordinates: { lat: s.lat, lng: s.lon },
                        timestamp: new Date()
                    };
                }).filter(d => d !== null);

                if (freshData.length > 0) {
                    await EnvironmentalData.deleteMany({});
                    await EnvironmentalData.insertMany(freshData);
                    return res.json(freshData);
                }
            }
            const fallbackData = await EnvironmentalData.find().sort({ timestamp: -1 });
            return res.json(fallbackData);
        }

        // Default: Return premium single-city data for Dashboard
        const dashboardData = await getEnvironmentData({ city, lat, lon });
        res.json(dashboardData);

    } catch (err) {
        console.error('❌ Error in /current:', err.message);
        res.status(500).json({ message: err.message });
    }
});

// Get Prediction from AI Service
router.get('/prediction/:locationId', async (req, res) => {
    try {
        const { locationId } = req.params;
        const currentData = await EnvironmentalData.findById(locationId);
        const currentAqi = currentData ? currentData.aqi : 85;

        const aiResponse = await axios.post('http://localhost:8000/predict-aqi', {
            location_id: locationId,
            current_aqi: currentAqi
        });

        res.json(aiResponse.data);
    } catch (err) {
        res.status(500).json({ message: 'AI Service Error: ' + err.message });
    }
});

export default router;
