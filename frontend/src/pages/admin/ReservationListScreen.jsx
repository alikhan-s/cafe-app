import React, { useCallback, useEffect, useState } from 'react';
import axios from '../../api/axios';
import { toast } from 'react-toastify';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import ConfirmDialog from '../../components/ConfirmDialog';
import { FaCheck, FaTimes, FaTrash } from 'react-icons/fa';
import { normalizeStatus, statusBadgeClass, statusLabel } from '../../utils/reservationStatus';

const ReservationListScreen = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // Reservation waiting for "Cancel" confirmation, and the id being updated right now.
    const [pendingCancel, setPendingCancel] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchReservations = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/reservations');
            setReservations(data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadReservations = async () => {
            try {
                const { data } = await axios.get('/reservations');
                if (!ignore) {
                    setReservations(data);
                    setLoading(false);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.response?.data?.message || err.message);
                    setLoading(false);
                }
            }
        };

        loadReservations();
        return () => {
            ignore = true;
        };
    }, []);

    // Confirming is safe and reversible, so it happens in one click.
    // Cancelling tells the guest their table is gone, so it asks first (in-app dialog).
    const updateStatus = async (id, status) => {
        setUpdatingId(id);
        try {
            await axios.put(`/reservations/${id}`, { status });
            toast.success(`Reservation ${status}`);
            fetchReservations();
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const closeCancelDialog = useCallback(() => setPendingCancel(null), []);

    const confirmCancel = async () => {
        if (!pendingCancel) return;
        await updateStatus(pendingCancel._id, 'cancelled');
        setPendingCancel(null);
    };

    const describe = (res) => {
        const who = res.user?.username || 'guest';
        const when = new Date(res.date).toLocaleString();
        return `${who}, ${when}, ${res.guestCount} ${res.guestCount === 1 ? 'guest' : 'guests'}`;
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Reservations</h1>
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
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">USER</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DATE & TIME</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">GUESTS</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">TABLE</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STATUS</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reservations.map((res) => (
                                    <tr key={res._id}>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res._id}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res.user && res.user.username}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{new Date(res.date).toLocaleString()}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res.guestCount}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{res.tableNumber || 'Any'}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusBadgeClass(res.status)}`}>
                                                {statusLabel(res.status)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <div className="flex space-x-2">
                                                {normalizeStatus(res.status) !== 'confirmed' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => updateStatus(res._id, 'confirmed')}
                                                        disabled={updatingId === res._id}
                                                        className="inline-flex items-center justify-center h-9 w-9 bg-green-500 hover:bg-green-700 text-white font-bold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-500 disabled:opacity-50"
                                                        title="Confirm"
                                                        aria-label={`Confirm reservation: ${describe(res)}`}
                                                    >
                                                        <FaCheck aria-hidden="true" />
                                                    </button>
                                                )}
                                                {normalizeStatus(res.status) !== 'cancelled' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPendingCancel(res)}
                                                        disabled={updatingId === res._id}
                                                        className="inline-flex items-center justify-center h-9 w-9 bg-red-500 hover:bg-red-700 text-white font-bold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 disabled:opacity-50"
                                                        title="Cancel"
                                                        aria-label={`Cancel reservation: ${describe(res)}`}
                                                    >
                                                        <FaTimes aria-hidden="true" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            <ConfirmDialog
                open={Boolean(pendingCancel)}
                title="Cancel this reservation?"
                confirmLabel="Cancel reservation"
                cancelLabel="Keep it"
                busyLabel="Cancelling…"
                busy={Boolean(pendingCancel) && updatingId === pendingCancel._id}
                onConfirm={confirmCancel}
                onCancel={closeCancelDialog}
            >
                {pendingCancel && (
                    <p>
                        <span className="font-medium text-gray-800">{describe(pendingCancel)}</span>
                        . The guest will see the reservation as cancelled.
                    </p>
                )}
            </ConfirmDialog>
        </div>
    );
};

export default ReservationListScreen;
