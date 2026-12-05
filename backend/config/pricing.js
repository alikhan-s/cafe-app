const FREE_SHIPPING_THRESHOLD = 100;
const SHIPPING_FEE = 10;
const TAX_RATE = 0.15;
const MIN_ITEM_QTY = 1;
const MAX_ITEM_QTY = 50;

const roundCurrency = (value) => Number(value.toFixed(2));

const calculateOrderPrices = (items) => {
    const itemsPrice = roundCurrency(
        items.reduce((acc, item) => acc + item.price * item.qty, 0)
    );
    const shippingPrice = itemsPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const taxPrice = roundCurrency(itemsPrice * TAX_RATE);
    const totalPrice = roundCurrency(itemsPrice + shippingPrice + taxPrice);

    return {
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
    };
};

module.exports = {
    FREE_SHIPPING_THRESHOLD,
    SHIPPING_FEE,
    TAX_RATE,
    MIN_ITEM_QTY,
    MAX_ITEM_QTY,
    calculateOrderPrices,
};
