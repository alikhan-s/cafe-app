const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const {
    MIN_ITEM_QTY,
    MAX_ITEM_QTY,
    calculateOrderPrices,
} = require('../config/pricing');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res, next) => {
    try {
        const { orderItems } = req.body;

        if (!Array.isArray(orderItems) || orderItems.length === 0) {
            res.status(400);
            throw new Error('No order items');
        }

        const requestedProductIds = [];

        for (const item of orderItems) {
            const productId = item?.product;
            const isValidIdType =
                typeof productId === 'string' ||
                productId instanceof mongoose.Types.ObjectId;

            if (!isValidIdType || !mongoose.Types.ObjectId.isValid(String(productId))) {
                res.status(400);
                throw new Error('Invalid menu item id');
            }

            if (
                typeof item.qty !== 'number' ||
                !Number.isInteger(item.qty) ||
                item.qty < MIN_ITEM_QTY ||
                item.qty > MAX_ITEM_QTY
            ) {
                res.status(400);
                throw new Error(
                    `Quantity must be an integer between ${MIN_ITEM_QTY} and ${MAX_ITEM_QTY}`
                );
            }

            requestedProductIds.push(String(productId));
        }

        const uniqueProductIds = [...new Set(requestedProductIds)];
        const menuItems = await MenuItem.find({ _id: { $in: uniqueProductIds } });
        const menuItemById = new Map(menuItems.map((doc) => [doc._id.toString(), doc]));

        const verifiedOrderItems = orderItems.map((item) => {
            const productId = String(item.product);
            const menuItem = menuItemById.get(productId);

            if (!menuItem) {
                res.status(404);
                throw new Error(`Menu item not found: ${productId}`);
            }

            if (menuItem.isAvailable === false) {
                res.status(400);
                throw new Error(`Menu item "${menuItem.name}" is currently unavailable`);
            }

            return {
                product: menuItem._id,
                name: menuItem.name,
                image: menuItem.image,
                price: menuItem.price,
                qty: item.qty,
            };
        });

        const { itemsPrice, shippingPrice, taxPrice, totalPrice } =
            calculateOrderPrices(verifiedOrderItems);

        const order = new Order({
            orderItems: verifiedOrderItems,
            user: req.user._id,
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice,
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        next(error);
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
    try {
        const pageSize = Number(req.query.pageSize) || 10;
        const page = Number(req.query.page) || 1;

        const count = await Order.countDocuments({});
        const orders = await Order.find({})
            .populate('user', 'id username')
            .limit(pageSize)
            .skip(pageSize * (page - 1));

        res.json({ orders, page, pages: Math.ceil(count / pageSize), total: count });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now();

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404);
            throw new Error('Order not found');
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addOrderItems,
    getMyOrders,
    getOrders,
    updateOrderToDelivered,
};
