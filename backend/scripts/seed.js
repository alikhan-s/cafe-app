const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

const demoMenuItems = [
    {
        name: 'Double Espresso',
        category: 'Coffee',
        description: 'Rich, velvety double shot pulled from freshly roasted Arabica beans.',
        price: 3.5,
        image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Classic Cappuccino',
        category: 'Coffee',
        description: 'Balanced espresso topped with steamed milk and dense micro-foam.',
        price: 4.75,
        image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Caramel Macchiato',
        category: 'Coffee',
        description: 'Silky steamed milk marked with espresso and house-made caramel.',
        price: 5.25,
        image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Iced Americano',
        category: 'Cold Drinks',
        description: 'Chilled espresso over crystal ice and filtered cold water.',
        price: 4.25,
        image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Ceremonial Matcha Latte',
        category: 'Tea',
        description: 'Stone-ground Uji matcha whisked with creamy oat or dairy milk.',
        price: 5.5,
        image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'French Butter Croissant',
        category: 'Pastry',
        description: 'Flaky, golden laminated pastry baked fresh every morning.',
        price: 3.95,
        image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Dark Chocolate Brownie',
        category: 'Dessert',
        description: 'Fudgy 70% dark cocoa square with crisp crackled edges.',
        price: 4.5,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
    {
        name: 'Wild Blueberry Muffin',
        category: 'Pastry',
        description: 'Tender vanilla crumb bursting with sweet wild blueberries.',
        price: 3.75,
        image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=600&q=80',
        isAvailable: true,
    },
];

const seedMenuItems = async ({ reset = false } = {}) => {
    if (reset) {
        await MenuItem.deleteMany({});
    }

    let upserted = 0;
    for (const item of demoMenuItems) {
        await MenuItem.findOneAndUpdate(
            { name: item.name },
            { $set: item },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        upserted += 1;
    }

    return upserted;
};

const runSeed = async () => {
    dotenv.config({ path: path.resolve(__dirname, '../.env') });

    if (!process.env.MONGO_URI) {
        console.error('Error: MONGO_URI is not set in backend/.env');
        process.exit(1);
    }

    const reset = process.argv.includes('--reset');

    try {
        await mongoose.connect(process.env.MONGO_URI);
        const count = await seedMenuItems({ reset });
        console.log(`Seeded ${count} demo menu items.`);
    } catch (error) {
        console.error(`Failed to seed database: ${error.message}`);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

if (require.main === module) {
    runSeed();
}

module.exports = {
    demoMenuItems,
    seedMenuItems,
};
