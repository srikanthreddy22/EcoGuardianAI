import express from 'express';
const router = express.Router();
import EcoScore from '../models/EcoScore.js';

import EnvironmentalData from '../models/EnvironmentalData.js';
import PollutionReport from '../models/PollutionReport.js';

// Get all eco scores
router.get('/', async (req, res) => {
    try {
        // Fetch all unique locations from environmental data
        const locations = await EnvironmentalData.distinct('location');

        const scores = await Promise.all(locations.map(async (loc) => {
            const envData = await EnvironmentalData.findOne({ location: loc }).sort({ timestamp: -1 });

            if (!envData) return null;

            const aqi = envData.aqi || 50;
            const temp = envData.temp || 25;
            const humidity = envData.humidity || 50;

            // Normalization for EcoScore Formula
            // AQI: lower is better (0-300 scale normalized to 0-100)
            const aqi_norm = Math.min(100, (aqi / 300) * 100);

            // Temperature: optimal around 24°C
            const temp_norm = Math.max(0, 100 - Math.abs(temp - 24) * 4);

            // Humidity: optimal around 50%
            const hum_norm = Math.max(0, 100 - Math.abs(humidity - 50) * 2);

            // Formula: EcoScore = (100 - AQI_normalized) * 0.6 + (Temperature_normalized) * 0.2 + (Humidity_normalized) * 0.2
            const score = Math.round(
                (100 - aqi_norm) * 0.6 +
                (temp_norm) * 0.2 +
                (hum_norm) * 0.2
            );

            return {
                city: loc,
                score: Math.max(0, Math.min(100, score)),
                aqi: aqi,
                temp: temp,
                humidity: humidity
            };
        }));

        // Filter out nulls and sort by score descending
        const rankedScores = scores
            .filter(s => s !== null)
            .sort((a, b) => b.score - a.score);

        res.json(rankedScores);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
