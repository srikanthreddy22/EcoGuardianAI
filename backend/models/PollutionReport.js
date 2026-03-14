import mongoose from 'mongoose';

const pollutionReportSchema = new mongoose.Schema({
    type: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    imageUrl: { type: String },
    coordinates: {
        lat: Number,
        lng: Number
    },
    timestamp: { type: Date, default: Date.now },
    status: { type: String, default: 'Pending' }
});

const PollutionReport = mongoose.model('PollutionReport', pollutionReportSchema);
export default PollutionReport;
