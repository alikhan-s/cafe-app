const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const promoteToAdmin = async () => {
    const email = process.argv[2]?.trim();

    if (!email) {
        console.error('Usage: npm run create-admin -- <email>');
        process.exit(1);
    }

    if (!process.env.MONGO_URI) {
        console.error('Error: MONGO_URI is not set in backend/.env');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOne({ email });
        if (!user) {
            console.error(`User with email "${email}" not found.`);
            process.exitCode = 1;
            return;
        }

        if (user.role === 'admin') {
            console.log(`${email} is already an admin.`);
            return;
        }

        user.role = 'admin';
        await user.save();
        console.log(`Successfully promoted ${email} to admin.`);
    } catch (error) {
        console.error(`Failed to promote user: ${error.message}`);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

promoteToAdmin();
