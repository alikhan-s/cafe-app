import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';
import Message from '../components/Message';
import { statusBadgeClass, statusLabel } from '../utils/reservationStatus';

// Order history: show dates in the guest's own locale and time zone (a UTC
// ISO prefix shows the wrong day for evening orders in UTC+5) and money with
// two decimals. Missing timestamps render as a dash instead of crashing.
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const formatDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : dateFormatter.format(d);
};

const DateCell = ({ value }) => {
    const text = formatDate(value);
    return text ? <time dateTime={value}>{text}</time> : <span aria-label="not available">—</span>;
};

const formatMoney = (value) => `$${Number(value || 0).toFixed(2)}`;

const ProfileScreen = () => {
    const { userInfo, updateUser } = useAuth();

    // Profile state
    const [username, setUsername] = useState(userInfo?.username || '');
    const email = userInfo?.email || '';
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loadingUpdate, setLoadingUpdate] = useState(false);

    // Order history state
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [errorOrders, setErrorOrders] = useState(null);

    // Reservation history state
    const [reservations, setReservations] = useState([]);
    const [loadingReservations, setLoadingReservations] = useState(true);
    const [errorReservations, setErrorReservations] = useState(null);

    // The active tab lives in the URL (?tab=reservations) so the header menu,
    // the back button and shared links can open the right list directly.
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') === 'reservations' ? 'reservations' : 'orders';
    const setActiveTab = (tab) => setSearchParams(tab === 'orders' ? {} : { tab }, { replace: true });

    useEffect(() => {
        if (!userInfo) {
            return;
        }

        let ignore = false;

        const loadMyOrders = async () => {
            try {
                const { data } = await axios.get('/orders/my');
                if (!ignore) {
                    setOrders(data);
                    setLoadingOrders(false);
                }
            } catch (err) {
                if (!ignore) {
                    setErrorOrders(err.response?.data?.message || err.message);
                    setLoadingOrders(false);
                }
            }
        };

        const loadMyReservations = async () => {
            try {
                const { data } = await axios.get('/reservations/my');
                if (!ignore) {
                    setReservations(data);
                    setLoadingReservations(false);
                }
            } catch (err) {
                if (!ignore) {
                    setErrorReservations(err.response?.data?.message || err.message);
                    setLoadingReservations(false);
                }
            }
        };

        loadMyOrders();
        loadMyReservations();

        return () => {
            ignore = true;
        };
    }, [userInfo]);

    const submitHandler = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        try {
            setLoadingUpdate(true);
            const { data } = await axios.put('/users/profile', {
                username,
                email,
                password,
            });
            setLoadingUpdate(false);
            updateUser(data);
            toast.success('Profile Updated Successfully');
        } catch (err) {
            setLoadingUpdate(false);
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row gap-8">
                <div className="md:w-1/3">
                    <h2 className="text-2xl font-bold mb-4">User Profile</h2>
                    <div className="bg-white shadow-md rounded-lg p-6">
                        <form onSubmit={submitHandler}>
                            <div className="mb-4">
                                <label className="block text-gray-700 font-bold mb-2">Name</label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 font-bold mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    disabled
                                    className="w-full px-3 py-2 border border-gray-300 bg-gray-100 rounded-md cursor-not-allowed"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 font-bold mb-2">Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 font-bold mb-2">Confirm Password</label>
                                <input
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 transition flex justify-center items-center"
                                disabled={loadingUpdate}
                            >
                                {loadingUpdate ? 'Updating...' : 'Update Profile'}
                            </button>
                        </form>
                    </div>
                </div>


                <div className="md:w-2/3">
                    <div className="flex space-x-4 mb-4">
                        <button
                            type="button"
                            aria-pressed={activeTab === 'orders'}
                            className={`px-4 py-2 font-bold rounded ${activeTab === 'orders' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            onClick={() => setActiveTab('orders')}
                        >
                            My Orders
                        </button>
                        <button
                            type="button"
                            aria-pressed={activeTab === 'reservations'}
                            className={`px-4 py-2 font-bold rounded ${activeTab === 'reservations' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            onClick={() => setActiveTab('reservations')}
                        >
                            My Reservations
                        </button>
                    </div>

                    {activeTab === 'orders' ? (
                        <>
                            {loadingOrders ? (
                                <Loader />
                            ) : errorOrders ? (
                                <Message variant="danger">{errorOrders}</Message>
                            ) : orders.length === 0 ? (
                                <div className="bg-white shadow-md rounded-lg p-8 text-center">
                                    <p className="text-gray-700 font-medium">You have no orders yet.</p>
                                    <Link to="/" className="inline-block mt-3 text-yellow-700 hover:text-yellow-800 font-semibold underline underline-offset-2">
                                        Browse the menu
                                    </Link>
                                </div>
                            ) : (
                                <div className="bg-white shadow-md rounded-lg overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full leading-normal">
                                            <thead>
                                                <tr>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DATE</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">TOTAL</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PAID</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DELIVERED</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {orders.map((order) => (
                                                    <tr key={order._id}>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{order._id.substring(0, 10)}...</td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm whitespace-nowrap"><DateCell value={order.createdAt} /></td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm whitespace-nowrap">{formatMoney(order.totalPrice)}</td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm whitespace-nowrap">
                                                            {order.isPaid ? <span className="text-green-600 font-bold"><DateCell value={order.paidAt} /></span> : <span className="text-red-600 font-bold">No</span>}
                                                        </td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm whitespace-nowrap">
                                                            {order.isDelivered ? <span className="text-green-600 font-bold"><DateCell value={order.deliveredAt} /></span> : <span className="text-red-600 font-bold">No</span>}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            {loadingReservations ? (
                                <Loader />
                            ) : errorReservations ? (
                                <Message variant="danger">{errorReservations}</Message>
                            ) : reservations.length === 0 ? (
                                <div className="bg-white shadow-md rounded-lg p-8 text-center">
                                    <p className="text-gray-700 font-medium">You have no reservations yet.</p>
                                    <Link to="/reserve" className="inline-block mt-3 text-yellow-700 hover:text-yellow-800 font-semibold underline underline-offset-2">
                                        Book a table
                                    </Link>
                                </div>
                            ) : (
                                <div className="bg-white shadow-md rounded-lg overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full leading-normal">
                                            <thead>
                                                <tr>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DATE & TIME</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">GUESTS</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">TABLE</th>
                                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STATUS</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reservations.map((res) => (
                                                    <tr key={res._id}>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                                            <DateCell value={res.date} />
                                                        </td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res.guestCount}</td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res.tableNumber || 'Any'}</td>
                                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusBadgeClass(res.status)}`}>
                                                                {statusLabel(res.status)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileScreen;
