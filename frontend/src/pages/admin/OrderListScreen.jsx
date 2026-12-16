import React, { useEffect, useState } from 'react';
import axios from '../../api/axios';
import { toast } from 'react-toastify';
import Loader from '../../components/Loader';
import Message from '../../components/Message';

// Shows "Dec 9, 2026, 14:05" in the admin's own locale and time zone instead of
// the raw UTC ISO prefix ("2026-12-09"), which can be off by a day.
const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
});

const formatDateTime = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date);
};

const formatMoney = (value) => `$${Number(value || 0).toFixed(2)}`;

// "2× Classic Cappuccino, 1× Croissant" so the barista sees what to prepare.
const itemsSummary = (items = []) =>
    items.length ? items.map((i) => `${i.qty}× ${i.name}`).join(', ') : '—';

const OrderListScreen = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deliveringId, setDeliveringId] = useState(null);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/orders');
            // Backend might return { orders, page, pages } or just array depending on implementation
            // Based on previous controller view: res.json({ orders, page, ... })
            setOrders(data.orders || data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadOrders = async () => {
            try {
                const { data } = await axios.get('/orders');
                if (!ignore) {
                    setOrders(data.orders || data);
                    setLoading(false);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.response?.data?.message || err.message);
                    setLoading(false);
                }
            }
        };

        loadOrders();
        return () => {
            ignore = true;
        };
    }, []);

    const deliverHandler = async (id) => {
        if (deliveringId) return;
        setDeliveringId(id);
        try {
            await axios.put(`/orders/${id}/deliver`, {});
            toast.success('Order marked as delivered');
            await fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setDeliveringId(null);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Orders</h1>
            {loading ? (
                <Loader />
            ) : error ? (
                <Message variant="danger">{error}</Message>
            ) : orders.length === 0 ? (
                <div className="bg-white shadow-md rounded-lg p-10 text-center text-gray-600">
                    <p className="text-lg font-medium">No orders yet.</p>
                    <p className="text-sm mt-1">New orders from guests will appear here.</p>
                </div>
            ) : (
                <div className="bg-white shadow-md rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full leading-normal">
                            <thead>
                                <tr>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        USER
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        ITEMS
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        DATE
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        TOTAL
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        PAID
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        DELIVERED
                                    </th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        ACTIONS
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order._id}>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <span className="font-mono text-xs text-gray-500 break-all">{order._id}</span>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {order.user && order.user.username}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm min-w-[12rem]">
                                            {itemsSummary(order.orderItems)}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <time dateTime={order.createdAt} className="whitespace-nowrap">
                                                {formatDateTime(order.createdAt)}
                                            </time>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {formatMoney(order.totalPrice)}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {order.isPaid ? (
                                                <time dateTime={order.paidAt} className="text-green-600 font-bold whitespace-nowrap">
                                                    {formatDateTime(order.paidAt)}
                                                </time>
                                            ) : (
                                                <span className="text-red-600 font-bold">No</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {order.isDelivered ? (
                                                <time dateTime={order.deliveredAt} className="text-green-600 font-bold whitespace-nowrap">
                                                    {formatDateTime(order.deliveredAt)}
                                                </time>
                                            ) : (
                                                <span className="text-red-600 font-bold">No</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {!order.isDelivered && (
                                                <button
                                                    type="button"
                                                    onClick={() => deliverHandler(order._id)}
                                                    disabled={Boolean(deliveringId)}
                                                    aria-label={`Mark as delivered: ${order.user?.username || 'guest'}, ${formatDateTime(order.createdAt)}, ${itemsSummary(order.orderItems)}`}
                                                    className="whitespace-nowrap bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-wait"
                                                >
                                                    {deliveringId === order._id ? 'Saving…' : 'Mark Delivered'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderListScreen;
