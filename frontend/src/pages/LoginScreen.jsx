import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    // Pages like the cart send guests here with ?redirect=/cart. Only same-app
    // paths are honored, so a crafted link cannot bounce users to another site.
    const requested = searchParams.get('redirect') || '';
    const redirect = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/';

    const submitHandler = async (e) => {
        e.preventDefault();
        if (submitting) return;
        // Block double submits and show progress while the request is in flight.
        setSubmitting(true);
        const success = await login(email, password);
        if (success) {
            navigate(redirect, { replace: true });
        } else {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6 text-center">Sign In</h1>
            {redirect === '/cart' && (
                <p className="mb-6 rounded border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
                    Sign in to place your order. Your cart is saved and you will return to it right after.
                </p>
            )}
            <form onSubmit={submitHandler} aria-busy={submitting}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                        Email Address
                    </label>
                    <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        required
                        placeholder="Enter email"
                        className="w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                        Password
                    </label>
                    <input
                        type="password"
                        id="password"
                        autoComplete="current-password"
                        required
                        placeholder="Enter password"
                        className="w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-wait"
                >
                    {submitting ? 'Signing in…' : 'Sign In'}
                </button>
            </form>
            <div className="mt-4 text-center">
                <p className="text-gray-600 text-sm">
                    New Customer?{' '}
                    <Link to="/register" className="text-yellow-700 hover:text-yellow-800 font-semibold underline underline-offset-2">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginScreen;
