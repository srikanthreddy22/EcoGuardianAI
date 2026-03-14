const mongoose = require('mongoose');
const EnvironmentalData = require('../models/EnvironmentalData');
const EcoScore = require('../models/EcoScore');
const PollutionReport = require('../models/PollutionReport');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecoguardian';

const locations = [
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
];

const seed = async () => {
    try {
        console.log('Connecting to:', MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB for seeding');

        // Clear existing data
        await EnvironmentalData.deleteMany({});
        await EcoScore.deleteMany({});
        await PollutionReport.deleteMany({});

        // Seed Environmental Data (Historical)
        const envData = [];
        for (const loc of locations) {
            for (let i = 0; i < 24; i += 4) {
                const time = new Date();
                time.setHours(time.getHours() - i);
                envData.push({
                    location: loc.name,
                    aqi: Math.floor(Math.random() * (loc.name === 'Tambaram' ? 100 : 50)) + 40,
                    temp: 24 + Math.floor(Math.random() * 8),
                    humidity: 50 + Math.floor(Math.random() * 20),
                    timestamp: time,
                    coordinates: { lat: loc.lat, lng: loc.lng }
                });
            }
        }
        await EnvironmentalData.insertMany(envData);
        console.log(`✅ Seeded ${envData.length} environmental data points`);

        // Seed Pollution Reports
        const reports = [
            { type: 'Industrial Smoke', description: 'Visible black smoke from factory chimney.', location: 'Ennore', status: 'Reviewing', coordinates: { lat: 13.2163, lng: 80.3228 } },
            { type: 'Waste Dumping', description: 'Unauthorized dumping in marshlands.', location: 'Pallikaranai', status: 'Investigating', coordinates: { lat: 12.9352, lng: 80.2137 } },
        ];
        await PollutionReport.insertMany(reports);
        console.log('✅ Seeded pollution reports');

        // Seed Eco Scores
        const scores = locations.map(loc => ({
            location: loc.name,
            score: 60 + Math.floor(Math.random() * 30),
            factors: {
                aqi: 40 + Math.floor(Math.random() * 100),
                temp: 26 + Math.floor(Math.random() * 6),
                humidity: 55 + Math.floor(Math.random() * 15),
                reportsCount: Math.floor(Math.random() * 10)
            }
        }));
        await EcoScore.insertMany(scores);
        console.log('✅ Seeded eco scores');

        console.log('🚀 Seeding complete!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
};

seed();
