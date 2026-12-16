import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/useAuth';
import Loader from '../components/Loader';

// Local calendar date as YYYY-MM-DD, for the date picker's lower bound.
const todayLocal = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const ReservationScreen = () => {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [guestCount, setGuestCount] = useState(2);
    const [tableNumber, setTableNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { userInfo } = useAuth();

    const submitHandler = async (e) => {
        e.preventDefault();

        if (!userInfo) {
            navigate('/login');
            return;
        }

        try {
            setLoading(true);

            // Combine date and time into a single Date object string if backend expects it, 
            // OR send them as is depending on backend. 
            // Looking at backend controller: const { date, tableNumber, guestCount } = req.body;
            // 'date' usually implies a full timestamp in JS/Mongo.
            const fullDate = new Date(`${date}T${time}`);
            if (fullDate.getTime() < Date.now()) {
                setLoading(false);
                toast.error('Please choose a time in the future.');
                return;
            }

            await axios.post('/reservations', {
                date: fullDate,
                guestCount: Number(guestCount),
                tableNumber: tableNumber ? Number(tableNumber) : undefined,
            });

            setLoading(false);
            toast.success('Reservation created successfully');
            navigate('/profile');
        } catch (err) {
            setLoading(false);
            toast.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-lg">
            <h1 className="text-3xl font-bold mb-6 text-center text-yellow-800">Book a Table</h1>

            {!userInfo && (
                <div className="mb-4 rounded-md border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900" role="note">
                    You need an account to book a table.{' '}
                    <Link to="/login" className="font-semibold underline underline-offset-2 hover:text-yellow-700">
                        Sign in
                    </Link>{' '}
                    or{' '}
                    <Link to="/register" className="font-semibold underline underline-offset-2 hover:text-yellow-700">
                        register
                    </Link>{' '}
                    first.
                </div>
            )}

            <div className="bg-white shadow-xl rounded-lg p-8">
                <form onSubmit={submitHandler} aria-busy={loading}>
                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2" htmlFor="res-date">Date</label>
                        <input
                            type="date"
                            id="res-date"
                            min={todayLocal()}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2" htmlFor="res-time">Time</label>
                        <input
                            type="time"
                            id="res-time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-bold mb-2" htmlFor="res-guests">Number of Guests</label>
                        <select
                            id="res-guests"
                            value={guestCount}
                            onChange={(e) => setGuestCount(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        >
                            {[...Array(10).keys()].map((x) => (
                                <option key={x + 1} value={x + 1}>
                                    {x + 1}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 font-bold mb-2" htmlFor="res-table">
                            Table Number <span className="text-sm font-normal text-gray-500">(Optional)</span>
                        </label>
                        <input
                            type="number"
                            id="res-table"
                            min="1"
                            step="1"
                            inputMode="numeric"
                            placeholder="Any specific table?"
                            value={tableNumber}
                            onChange={(e) => setTableNumber(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-4 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 transition duration-300 disabled:opacity-60 disabled:cursor-wait"
                    >
                        {loading ? 'Booking…' : userInfo ? 'Book Now' : 'Sign in to book'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ReservationScreen;
