process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.CLIENT_URL = 'https://cafe-app-woad-seven.vercel.app';

jest.mock('multer-storage-cloudinary', () => {
    const multer = require('multer');
    return {
        CloudinaryStorage: jest.fn().mockImplementation(() => {
            const memStorage = multer.memoryStorage();
            return {
                _handleFile(req, file, cb) {
                    memStorage._handleFile(req, file, (err, info) => {
                        if (err) {
                            return cb(err);
                        }
                        return cb(null, {
                            ...info,
                            path: `https://res.cloudinary.com/demo/image/upload/${file.originalname}`,
                        });
                    });
                },
                _removeFile(req, file, cb) {
                    memStorage._removeFile(req, file, cb);
                },
            };
        }),
    };
});

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const {
    connectTestDB,
    clearTestDB,
    closeTestDB,
    createUserWithToken,
    createMenuItem,
} = require('./setup');

beforeAll(async () => {
    await connectTestDB();
});

afterEach(async () => {
    await clearTestDB();
});

afterAll(async () => {
    await closeTestDB();
});

describe('Auth & Role Security', () => {
    test('POST /api/auth/register ignores role from body and always creates role "user"', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                username: 'attacker',
                email: 'attacker@example.com',
                password: 'password123',
                role: 'admin',
            });

        expect(res.status).toBe(201);
        expect(res.body.role).toBe('user');
        expect(res.body.token).toBeDefined();

        const createdUser = await User.findById(res.body._id);
        expect(createdUser).not.toBeNull();
        expect(createdUser.role).toBe('user');
    });
});

describe('Upload Security & Validation', () => {
    test('POST /api/upload returns 401 when unauthenticated', async () => {
        const res = await request(app)
            .post('/api/upload')
            .attach('image', Buffer.from('fake-png'), {
                filename: 'coffee.png',
                contentType: 'image/png',
            });

        expect(res.status).toBe(401);
    });

    test('POST /api/upload returns 401/403 for a normal user', async () => {
        const { token } = await createUserWithToken({
            username: 'regular',
            email: 'regular@example.com',
            role: 'user',
        });

        const res = await request(app)
            .post('/api/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('image', Buffer.from('fake-png'), {
                filename: 'coffee.png',
                contentType: 'image/png',
            });

        expect([401, 403]).toContain(res.status);
    });

    test('POST /api/upload rejects unsupported file type with 400', async () => {
        const { token } = await createUserWithToken({
            username: 'admin',
            email: 'admin@example.com',
            role: 'admin',
        });

        const res = await request(app)
            .post('/api/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('image', Buffer.from('plain text'), {
                filename: 'malicious.txt',
                contentType: 'text/plain',
            });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/Invalid file type/i);
    });

    test('POST /api/upload rejects files larger than 2 MB with 400', async () => {
        const { token } = await createUserWithToken({
            username: 'admin',
            email: 'admin@example.com',
            role: 'admin',
        });

        const oversizedBuffer = Buffer.alloc(2 * 1024 * 1024 + 1024, 0);

        const res = await request(app)
            .post('/api/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('image', oversizedBuffer, {
                filename: 'huge.png',
                contentType: 'image/png',
            });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/too large|2 MB/i);
    });

    test('POST /api/upload rejects request without file with 400', async () => {
        const { token } = await createUserWithToken({
            username: 'admin',
            email: 'admin@example.com',
            role: 'admin',
        });

        const res = await request(app)
            .post('/api/upload')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(400);
    });

    test('POST /api/upload allows admin with valid image under 2 MB', async () => {
        const { token } = await createUserWithToken({
            username: 'admin',
            email: 'admin@example.com',
            role: 'admin',
        });

        const res = await request(app)
            .post('/api/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('image', Buffer.from('valid-png-bytes'), {
                filename: 'latte.png',
                contentType: 'image/png',
            });

        expect(res.status).toBe(200);
        expect(res.text).toBe('https://res.cloudinary.com/demo/image/upload/latte.png');
    });
});

describe('Server-side Order Pricing & Validation', () => {
    test('POST /api/orders ignores client prices/totalPrice and computes totals from DB', async () => {
        const { token } = await createUserWithToken({
            username: 'buyer',
            email: 'buyer@example.com',
            role: 'user',
        });
        const espresso = await createMenuItem({ name: 'Espresso', price: 4.5 });
        const croissant = await createMenuItem({ name: 'Croissant', price: 3.5 });

        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [
                    { product: espresso._id, qty: 2, price: 0.01, name: 'Tampered' },
                    { product: croissant._id, qty: 1, price: 0.01 },
                ],
                itemsPrice: 0.03,
                shippingPrice: 0,
                taxPrice: 0,
                totalPrice: 0.01,
            });

        // items = 2 * 4.5 + 1 * 3.5 = 12.50
        // shipping = 10 (<= 100), tax = 1.88 (0.15 * 12.5 = 1.875 -> 1.88)
        // total = 24.38
        expect(res.status).toBe(201);
        expect(res.body.itemsPrice).toBe(12.5);
        expect(res.body.shippingPrice).toBe(10);
        expect(res.body.taxPrice).toBe(1.88);
        expect(res.body.totalPrice).toBe(24.38);
        expect(res.body.orderItems[0].name).toBe('Espresso');
        expect(res.body.orderItems[0].price).toBe(4.5);

        const savedOrder = await Order.findById(res.body._id);
        expect(savedOrder.totalPrice).toBe(24.38);
    });

    test('POST /api/orders applies free shipping only when itemsPrice > 100', async () => {
        const { token } = await createUserWithToken({
            username: 'bulk',
            email: 'bulk@example.com',
            role: 'user',
        });
        const box = await createMenuItem({ name: 'Coffee Box', price: 60 });
        const snack = await createMenuItem({ name: 'Snack Pack', price: 50 });

        const atBoundaryRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [{ product: snack._id, qty: 2 }],
            });

        expect(atBoundaryRes.status).toBe(201);
        expect(atBoundaryRes.body.itemsPrice).toBe(100);
        expect(atBoundaryRes.body.shippingPrice).toBe(10);
        expect(atBoundaryRes.body.taxPrice).toBe(15);
        expect(atBoundaryRes.body.totalPrice).toBe(125);

        const freeShippingRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [{ product: box._id, qty: 2 }],
            });

        expect(freeShippingRes.status).toBe(201);
        expect(freeShippingRes.body.itemsPrice).toBe(120);
        expect(freeShippingRes.body.shippingPrice).toBe(0);
        expect(freeShippingRes.body.taxPrice).toBe(18);
        expect(freeShippingRes.body.totalPrice).toBe(138);
    });

    test.each([0, -2, 51, 1.5, '2'])('POST /api/orders rejects invalid qty %p with 400', async (badQty) => {
        const { token } = await createUserWithToken({
            username: 'qtyuser',
            email: 'qty@example.com',
        });
        const item = await createMenuItem();

        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [{ product: item._id, qty: badQty }],
            });

        expect(res.status).toBe(400);
    });

    test('POST /api/orders rejects empty items, bad product id, missing item, and unavailable item', async () => {
        const { token } = await createUserWithToken({
            username: 'edgeuser',
            email: 'edge@example.com',
        });
        const unavailable = await createMenuItem({
            name: 'Seasonal Brew',
            isAvailable: false,
        });

        const emptyRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({ orderItems: [] });
        expect(emptyRes.status).toBe(400);

        const invalidIdRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({ orderItems: [{ product: 'not-an-id', qty: 1 }] });
        expect(invalidIdRes.status).toBe(400);

        const missingIdRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [{ product: new mongoose.Types.ObjectId(), qty: 1 }],
            });
        expect(missingIdRes.status).toBe(404);

        const unavailableRes = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                orderItems: [{ product: unavailable._id, qty: 1 }],
            });
        expect(unavailableRes.status).toBe(400);
    });
});

describe('Admin Authorization on Protected Routes', () => {
    test('Admin-only endpoints return 401 when unauthenticated and 401/403 for normal users', async () => {
        const { user, token: userToken } = await createUserWithToken({
            username: 'normal',
            email: 'normal@example.com',
            role: 'user',
        });
        const { token: adminToken } = await createUserWithToken({
            username: 'boss',
            email: 'boss@example.com',
            role: 'admin',
        });
        const menuItem = await createMenuItem();
        const order = await Order.create({
            user: user._id,
            orderItems: [
                {
                    name: menuItem.name,
                    qty: 1,
                    image: menuItem.image,
                    price: menuItem.price,
                    product: menuItem._id,
                },
            ],
            itemsPrice: 4.5,
            shippingPrice: 10,
            taxPrice: 0.68,
            totalPrice: 15.18,
        });
        const reservation = await Reservation.create({
            user: user._id,
            date: new Date(),
            guestCount: 2,
            tableNumber: 4,
        });

        const adminRoutes = [
            { method: 'post', path: '/api/menu', body: { name: 'Latte', category: 'Coffee', price: 5 } },
            { method: 'put', path: `/api/menu/${menuItem._id}`, body: { price: 5.5 } },
            { method: 'delete', path: `/api/menu/${menuItem._id}` },
            { method: 'get', path: '/api/orders' },
            { method: 'put', path: `/api/orders/${order._id}/deliver`, body: {} },
            { method: 'get', path: '/api/reservations' },
            { method: 'put', path: `/api/reservations/${reservation._id}`, body: { status: 'confirmed' } },
        ];

        for (const route of adminRoutes) {
            const unauthReq = request(app)[route.method](route.path);
            if (route.body) {
                unauthReq.send(route.body);
            }
            const unauthRes = await unauthReq;
            expect(unauthRes.status).toBe(401);

            const userReq = request(app)[route.method](route.path).set('Authorization', `Bearer ${userToken}`);
            if (route.body) {
                userReq.send(route.body);
            }
            const userRes = await userReq;
            expect([401, 403]).toContain(userRes.status);
        }

        const adminOrdersRes = await request(app)
            .get('/api/orders')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(adminOrdersRes.status).toBe(200);

        const adminCreateRes = await request(app)
            .post('/api/menu')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Flat White', category: 'Coffee', price: 4.75 });
        expect(adminCreateRes.status).toBe(201);
    });
});

describe('CORS & Auth Rate Limiting', () => {
    test('CORS blocks disallowed origins and allows configured CLIENT_URL', async () => {
        const blockedRes = await request(app)
            .get('/api/menu')
            .set('Origin', 'https://evil.example.com');
        expect(blockedRes.status).toBe(403);

        const allowedRes = await request(app)
            .get('/api/menu')
            .set('Origin', 'https://cafe-app-woad-seven.vercel.app');
        expect(allowedRes.status).toBe(200);
        expect(allowedRes.headers['access-control-allow-origin']).toBe(
            'https://cafe-app-woad-seven.vercel.app'
        );
    });

    test('POST /api/auth/login rate limits after 20 requests per 15 min window', async () => {
        process.env.TEST_RATE_LIMIT = 'true';
        try {
            for (let i = 0; i < 20; i += 1) {
                const res = await request(app)
                    .post('/api/auth/login')
                    .send({ email: 'nobody@example.com', password: 'wrongpassword' });
                expect(res.status).toBe(401);
            }

            const blockedRes = await request(app)
                .post('/api/auth/login')
                .send({ email: 'nobody@example.com', password: 'wrongpassword' });
            expect(blockedRes.status).toBe(429);
        } finally {
            delete process.env.TEST_RATE_LIMIT;
        }
    });
});
