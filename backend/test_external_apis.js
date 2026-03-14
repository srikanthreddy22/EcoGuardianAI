const axios = require('axios');
require('dotenv').config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const WAQI_TOKEN = process.env.AQI_API_KEY;

async function testAPIs() {
    const city = 'Chennai';
    console.log(`Testing APIs for ${city}...`);

    try {
        console.log("Testing OpenWeather...");
        const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${OPENWEATHER_API_KEY}&units=metric`);
        console.log("✅ OpenWeather success:", weatherRes.data.main.temp, "°C");
    } catch (err) {
        console.log("❌ OpenWeather failed:", err.message);
        if (err.response) console.log("   Status:", err.response.status, err.response.data);
    }

    try {
        console.log("\nTesting WAQI...");
        const waqiRes = await axios.get(`https://api.waqi.info/feed/${city}/?token=${WAQI_TOKEN}`);
        if (waqiRes.data.status === 'ok') {
            console.log("✅ WAQI success:", waqiRes.data.data.aqi);
        } else {
            console.log("❌ WAQI returned status:", waqiRes.data.status, waqiRes.data.data);
        }
    } catch (err) {
        console.log("❌ WAQI failed:", err.message);
    }
}

testAPIs();
