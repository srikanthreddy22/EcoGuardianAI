const mongoose = require('mongoose');
const EnvironmentalData = require('./models/EnvironmentalData');
require('dotenv').config();

const clearDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const result = await EnvironmentalData.deleteMany({});
        console.log(`Deleted ${result.deletedCount} documents.`);
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

clearDB();
