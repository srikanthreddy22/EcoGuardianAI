import User from '../models/User.js';

const seedAdmin = async () => {
    try {
        const adminEmail = 'admin@ecoguardian.ai';
        const adminExists = await User.findOne({ email: adminEmail });

        if (!adminExists) {
            await User.create({
                name: 'System Admin',
                email: adminEmail,
                password: 'admin123',
                role: 'admin'
            });
            console.log('✅ Default admin created');
        } else {
            console.log('✅ Default admin exists');
        }
    } catch (error) {
        console.error('❌ Error seeding admin:', error.message);
    }
};

export default seedAdmin;
