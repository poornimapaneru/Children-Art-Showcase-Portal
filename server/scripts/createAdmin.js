const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: require('path').join(__dirname, '../.env') });

const User = require('../models/User');

const createAdmin = async () => {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error('Please add ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to your .env file.');
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error('Admin password must contain at least 8 characters.');
        }

        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected');

        const email = ADMIN_EMAIL.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role === 'admin') {
                console.log('An admin account with this email already exists.');
            } else {
                console.log('This email is already registered as a parent account. Choose another email.');
            }
            return;
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        await User.create({
            name: ADMIN_NAME.trim(),
            email,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin account created successfully!');
        console.log(`Admin Email: ${email}`);

    } catch (error) {
        console.error('Admin creation failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();