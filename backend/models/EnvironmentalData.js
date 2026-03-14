import mongoose from 'mongoose';

const environmentalDataSchema = new mongoose.Schema({
    location: { type: String, required: true },
    aqi: { type: Number, required: true },
    temp: { type: Number, required: true },
    humidity: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
    coordinates: {
        lat: Number,
        lng: Number
    }
});

const EnvironmentalData = mongoose.model('EnvironmentalData', environmentalDataSchema);
export default EnvironmentalData;
