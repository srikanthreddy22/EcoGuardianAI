import express from 'express';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateChatbotReply } from '../services/chatbotService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

import { OPENWEATHER_API_KEY, AQI_API_KEY as WAQI_TOKEN } from '../config/env.js';

// Load cities for extraction
let indianCities = [];
try {
    const citiesPath = path.join(__dirname, '../data/indianCities.json');
    indianCities = JSON.parse(fs.readFileSync(citiesPath, 'utf8'));
} catch (err) {
    console.error("Error loading cities:", err.message);
}

// Intent Detection Keywords
const INTENTS = {
    WEATHER: ['weather', 'rain', 'temperature', 'temp', 'humidity', 'wind', 'forecast', 'sunny', 'cloudy', 'hot', 'cold'],
    AQI: ['aqi', 'pollution', 'air quality', 'smog', 'smoke', 'pm2.5', 'pm10'],
    HEALTH: ['safe', 'outside', 'mask', 'dangerous', 'health', 'jog', 'exercise', 'outdoor'],
    LOCATION: ['where', 'location', 'city', 'place', 'here']
};

function extractCity(message) {
    const text = message.toLowerCase();
    const sortedCities = [...indianCities].sort((a, b) => b.city.length - a.city.length);

    for (const cityObj of sortedCities) {
        if (text.includes(cityObj.city.toLowerCase())) {
            return cityObj.city;
        }
    }
    return null;
}

router.post('/chatbot', async (req, res) => {
    try {
        const { message, cityData: frontendCityData } = req.body;
        console.log("User message:", message);

        // 1. Detect Intent/City
        const text = message.toLowerCase();
        let city = extractCity(message);
        if (!city && frontendCityData && frontendCityData.city) {
            city = frontendCityData.city;
        }

        let envData = {};
        let directPrefix = "";

        // 2. Fetch Live Context (Weather/AQI)
        if (city) {
            try {
                const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${OPENWEATHER_API_KEY}&units=metric`);
                envData.weather = {
                    description: weatherRes.data.weather[0].description,
                    temp: weatherRes.data.main.temp
                };
            } catch (err) { }

            try {
                const waqiRes = await axios.get(`https://api.waqi.info/feed/${city}/?token=${WAQI_TOKEN}`);
                if (waqiRes.data.status === 'ok') {
                    envData.aqi = {
                        value: waqiRes.data.data.aqi,
                        status: waqiRes.data.data.aqi > 100 ? 'Unhealthy' : 'Good'
                    };
                }
            } catch (err) { }
        }

        // 3. Generate Reply
        const aiMessage = city ? `${message} (Context: Data for ${city}: ${JSON.stringify(envData)})` : message;
        const reply = await generateChatbotReply(aiMessage);

        console.log(`✨ [Chatbot] AI Reply: "${reply.substring(0, 50)}..."`);
        res.json({ reply });

    } catch (error) {
        console.error("❌ Chatbot Error:", error.message);
        res.status(500).json({
            reply: "EcoBot AI is currently unavailable."
        });
    }
});

export default router;
