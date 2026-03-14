const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const resetAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        let admin = await User.findOne({ email: 'admin@ecoguardian.ai' });

        if (admin) {
            console.log('Found admin. Resetting password...');
            admin.password = 'admin123';
            await admin.save();
            console.log('✅ Admin password reset and hashed.');
        } else {
            console.log('Admin not found. Creating...');
            await User.create({
                name: 'System Admin',
                email: 'admin@ecoguardian.ai',
                password: 'admin123',
                role: 'admin'
            });
            console.log('✅ Default admin created and hashed.');
        }
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

resetAdmin();
