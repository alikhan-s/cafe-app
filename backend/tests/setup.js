const fs = require('fs');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');

let mongoServer;

const connectTestDB = async () => {
    const cachedBinaryDir = path.resolve(
        __dirname,
        '../node_modules/.cache/mongodb-memory-server'
    );
    const hasCachedBinary =
        fs.existsSync(cachedBinaryDir) &&
        fs.readdirSync(cachedBinaryDir).some((file) => file.startsWith('mongod-'));

    const options =
        !process.env.MONGOMS_DOWNLOAD_DIR && hasCachedBinary
            ? { binary: { downloadDir: cachedBinaryDir } }
            : {};

    mongoServer = await MongoMemoryServer.create(options);
    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: { os },
    });
};

const clearTestDB = async () => {
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

const closeTestDB = async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    }
    if (mongoServer) {
        await mongoServer.stop();
    }
};

const createUserWithToken = async ({
    username = 'testuser',
    email = 'testuser@example.com',
    password = 'password123',
    role = 'user',
} = {}) => {
    const user = await User.create({ username, email, password, role });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
    return { user, token };
};

const createMenuItem = async (overrides = {}) => {
    return MenuItem.create({
        name: 'House Espresso',
        category: 'Coffee',
        description: 'Rich double shot espresso',
        price: 4.5,
        image: 'https://example.com/espresso.jpg',
        isAvailable: true,
        ...overrides,
    });
};

module.exports = {
    connectTestDB,
    clearTestDB,
    closeTestDB,
    createUserWithToken,
    createMenuItem,
};
