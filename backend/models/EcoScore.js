import mongoose from 'mongoose';

const ecoScoreSchema = new mongoose.Schema({
    location: { type: String, required: true },
    score: { type: Number, required: true },
    factors: {
        aqi: Number,
        temp: Number,
        humidity: Number,
        reportsCount: Number
    },
    timestamp: { type: Date, default: Date.now }
});

const EcoScore = mongoose.model('EcoScore', ecoScoreSchema);
export default EcoScore;
