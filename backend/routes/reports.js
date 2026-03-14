import express from 'express';
const router = express.Router();
import PollutionReport from '../models/PollutionReport.js';

// Submit report
router.post('/', async (req, res) => {
    const report = new PollutionReport({
        type: req.body.type,
        description: req.body.description,
        location: req.body.location,
        imageUrl: req.body.imageUrl,
        coordinates: req.body.coordinates
    });

    try {
        const newReport = await report.save();
        res.status(201).json(newReport);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get all reports
router.get('/', async (req, res) => {
    try {
        const reports = await PollutionReport.find();
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
