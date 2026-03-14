const mongoose = require('mongoose');
const EnvironmentalData = require('./models/EnvironmentalData');
require('dotenv').config();

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const count = await EnvironmentalData.countDocuments();
        console.log(`Current record count: ${count}`);

        const latest = await EnvironmentalData.findOne().sort({ timestamp: -1 });
        if (latest) {
            console.log(`Latest timestamp: ${latest.timestamp}`);
        }
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDB();
