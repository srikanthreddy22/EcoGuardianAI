import axios from 'axios';
import { OPENWEATHER_API_KEY, AQI_API_KEY as WAQI_TOKEN } from '../config/env.js';

export const getEnvironmentData = async (options = {}) => {
    try {
        const { city, lat: targetLat, lon: targetLon } = options;
        let weatherUrl;

        if (targetLat && targetLon) {
            weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${targetLat}&lon=${targetLon}&appid=${OPENWEATHER_API_KEY}&units=metric`;
        } else {
            weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city || 'Chennai'},IN&appid=${OPENWEATHER_API_KEY}&units=metric`;
        }

        // 1. Fetch Weather Data (and coordinates) from OpenWeather
        const weatherRes = await axios.get(weatherUrl);
        
        const { coord, main, wind, name } = weatherRes.data;
        const lat = coord.lat;
        const lon = coord.lon;

        // 2. Fetch Detailed AQI Data from WAQI using coordinates
        const waqiRes = await axios.get(`https://api.waqi.info/feed/geo:${lat};${lon}/?token=${WAQI_TOKEN}`);
        
        let aqiData = {
            aqi: 0,
            pm25: 0,
            pm10: 0,
            category: 'Unknown'
        };

        if (waqiRes.data.status === 'ok') {
            const data = waqiRes.data.data;
            aqiData.aqi = data.aqi;
            aqiData.pm25 = data.iaqi.pm25 ? data.iaqi.pm25.v : 0;
            aqiData.pm10 = data.iaqi.pm10 ? data.iaqi.pm10.v : 0;
            
            // Determine Category
            if (aqiData.aqi <= 50) aqiData.category = 'Good';
            else if (aqiData.aqi <= 100) aqiData.category = 'Moderate';
            else if (aqiData.aqi <= 150) aqiData.category = 'Unhealthy for Sensitive';
            else if (aqiData.aqi <= 200) aqiData.category = 'Unhealthy';
            else if (aqiData.aqi <= 300) aqiData.category = 'Very Unhealthy';
            else aqiData.category = 'Hazardous';
        }

        // 3. Merge Results
        return {
            city: name,
            aqi: aqiData.aqi,
            pm25: aqiData.pm25,
            pm10: aqiData.pm10,
            temperature: main.temp,
            humidity: main.humidity,
            windSpeed: Math.round(wind.speed * 3.6), // convert m/s to km/h
            category: aqiData.category,
            timestamp: new Date()
        };
    } catch (error) {
        console.error(`❌ [EnvironmentService] Error for ${city}:`, error.message);
        throw new Error('Unable to fetch environmental data. Please try again later.');
    }
};
