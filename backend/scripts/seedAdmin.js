const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecoguardian';
        await mongoose.connect(MONGO_URI);

        console.log('Connected to MongoDB...');

        // Check if admin exists
        const adminExists = await User.findOne({ email: 'admin@ecoguardian.ai' });

        if (adminExists) {
            console.log('Admin user already exists.');
            process.exit();
        }

        const adminUser = {
            name: 'Alex Rivers',
            email: 'admin@ecoguardian.ai',
            password: 'admin123',
            role: 'admin'
        };

        await User.create(adminUser);

        console.log('✅ Default Admin Account Created:');
        console.log('   Email: admin@ecoguardian.ai');
        console.log('   Pass:  admin123');

        process.exit();
    } catch (error) {
        console.error('❌ Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
