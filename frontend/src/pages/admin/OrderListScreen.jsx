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

const OrderListScreen = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
        try {
            await axios.put(`/orders/${id}/deliver`, {});
            toast.success('Order marked as delivered');
            fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Orders</h1>
            {loading ? (
                <Loader />
            ) : error ? (
                <Message variant="danger">{error}</Message>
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
                                            {order._id}
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            {order.user && order.user.username}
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
                                                    onClick={() => deliverHandler(order._id)}
                                                    className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-xs"
                                                >
                                                    Mark Delivered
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
