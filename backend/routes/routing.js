import express from 'express';
const router = express.Router();
import axios from 'axios';

import { GOOGLE_MAPS_API_KEY, AQI_API_KEY, OPENWEATHER_API_KEY } from '../config/env.js';

// Helper to geocode address to coordinates using Nominatim
const geocode = async (query) => {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: {
            q: query,
            format: 'json',
            limit: 1
        },
        headers: { 'User-Agent': 'EcoGuardianAI/1.0' }
    });
    if (response.data && response.data.length > 0) {
        return {
            lat: parseFloat(response.data[0].lat),
            lng: parseFloat(response.data[0].lon),
            display_name: response.data[0].display_name
        };
    }
    throw new Error(`Location not found: ${query}`);
};

// POST /api/routing/find-route
router.post('/find-route', async (req, res) => {
    try {
        const { origin, destination } = req.body;

        // 1. Geocode place names to coordinates
        const start = typeof origin === 'string' ? await geocode(origin) : origin;
        const end = typeof destination === 'string' ? await geocode(destination) : destination;

        // 2. Call OSRM API
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`;
        const routingResponse = await axios.get(osrmUrl);

        if (routingResponse.data.code !== 'Ok') {
            return res.status(400).json({ message: 'Routing API Error: ' + routingResponse.data.code });
        }

        const routes = routingResponse.data.routes;

        // 3. Process each route
        const processedRoutes = await Promise.all(routes.map(async (route, index) => {
            const steps = route.legs[0].steps;
            const distance = (route.distance / 1000).toFixed(1) + ' km';
            const durationValue = route.duration;
            const duration = Math.round(route.duration / 60) + ' min';

            // Points of interest for weather: Start, Midpoint, Destination
            const pointsOfInterest = [
                { lat: start.lat, lng: start.lng, label: 'Origin' },
                {
                    lat: steps[Math.floor(steps.length / 2)].maneuver.location[1],
                    lng: steps[Math.floor(steps.length / 2)].maneuver.location[0],
                    label: 'Midpoint'
                },
                { lat: end.lat, lng: end.lng, label: 'Destination' }
            ];

            // Fetch weather for points of interest
            const weatherData = await Promise.all(pointsOfInterest.map(async (point) => {
                try {
                    if (!OPENWEATHER_API_KEY) throw new Error('OpenWeather API Key missing');
                    const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${point.lat}&lon=${point.lng}&appid=${OPENWEATHER_API_KEY}&units=metric`);
                    return {
                        ...point,
                        temp: weatherRes.data.main.temp,
                        humidity: weatherRes.data.main.humidity,
                        windSpeed: weatherRes.data.wind.speed * 3.6, // Convert m/s to km/h
                        condition: weatherRes.data.weather[0].description,
                        icon: weatherRes.data.weather[0].icon
                    };
                } catch (err) {
                    console.error(`Weather API Error at ${point.label}:`, err.message);
                    return { ...point, temp: 25, humidity: 60, windSpeed: 10, condition: 'Clear Sky', icon: '01d', error: true };
                }
            }));

            let totalAqi = 0;
            let sampleCount = 0;
            let segments = [];

            // Sample AQI at key points
            const sampleIndices = new Set([0, Math.floor(steps.length / 2), steps.length - 1]);
            // Add some more samples for longer routes
            for (let i = 0; i < steps.length; i += 10) sampleIndices.add(i);

            for (let i = 0; i < steps.length; i++) {
                const step = steps[i];
                const point = {
                    lat: step.maneuver.location[1],
                    lng: step.maneuver.location[0]
                };

                let stepAqi = 50;

                if (sampleIndices.has(i)) {
                    try {
                        const aqiResponse = await axios.get(`https://api.waqi.info/feed/geo:${point.lat};${point.lng}/`, {
                            params: { token: AQI_API_KEY }
                        });

                        if (aqiResponse.data.status === 'ok') {
                            stepAqi = aqiResponse.data.data.aqi;
                            totalAqi += stepAqi;
                            sampleCount++;
                        }
                    } catch (err) {
                        console.error('AQI Fetch Error:', err.message);
                    }
                } else {
                    stepAqi = sampleCount > 0 ? Math.round(totalAqi / sampleCount) : 50;
                }

                segments.push({
                    coordinates: step.geometry.coordinates.map(c => [c[1], c[0]]),
                    aqi: stepAqi,
                    instruction: step.maneuver.instruction
                });
            }

            const avgAqi = sampleCount > 0 ? Math.round(totalAqi / sampleCount) : 50;
            const avgTemp = weatherData.reduce((acc, curr) => acc + curr.temp, 0) / weatherData.length;
            const avgHum = weatherData.reduce((acc, curr) => acc + curr.humidity, 0) / weatherData.length;

            // Health Score Calculation (AQI 60%, Temp 20%, Humidity 20%)
            // Lower is better. AQI <= 50 is base (0 score). Temp 24 is ideal. Humidity 50 is ideal.
            const aqiScore = (avgAqi / 300) * 60;
            const tempScore = (Math.abs(avgTemp - 24) / 10) * 20; // 10 degree deviation = full 20 points
            const humScore = (Math.abs(avgHum - 50) / 50) * 20; // 50% deviation = full 20 points
            const healthScore = Math.round(aqiScore + tempScore + humScore);

            let routeType = 'Alternative';
            if (index === 0) routeType = 'Fastest';

            return {
                id: `route-${index}`,
                type: routeType,
                distance: distance,
                duration: duration,
                durationValue: durationValue,
                geometry: route.geometry,
                avgAqi: avgAqi,
                avgTemp: Math.round(avgTemp),
                avgHum: Math.round(avgHum),
                healthScore: healthScore,
                segments: segments,
                weatherPoints: weatherData,
                weatherCondition: weatherData[0].condition
            };
        }));

        // Identify Shortest and Healthiest
        const sortedByDistance = [...processedRoutes].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
        const sortedByHealth = [...processedRoutes].sort((a, b) => a.healthScore - b.healthScore);

        // Update types
        const healthiestRoute = sortedByHealth[0];
        const shortestRoute = sortedByDistance[0];

        processedRoutes.forEach(r => {
            if (r.id === healthiestRoute.id) r.type = 'Green Route';
            else if (r.id === shortestRoute.id) r.type = 'Shortest';
        });

        const result = {
            fastest: processedRoutes[0],
            healthiest: healthiestRoute,
            shortest: shortestRoute,
            allRoutes: processedRoutes
        };

        res.json(result);
    } catch (err) {
        console.error('Routing Error:', err);
        res.status(500).json({ message: 'Routing Server Error: ' + err.message });
    }
});

export default router;
