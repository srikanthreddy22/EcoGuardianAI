const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const checkAdmin = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecoguardian';
        await mongoose.connect(MONGO_URI);
        const admin = await User.findOne({ email: 'admin@ecoguardian.ai' });
        if (admin) {
            console.log('✅ Admin user found:', admin.email, 'Role:', admin.role);
        } else {
            console.log('❌ Admin user NOT found.');
        }
        process.exit();
    } catch (error) {
        console.error('Error checking admin:', error);
        process.exit(1);
    }
};

checkAdmin();
