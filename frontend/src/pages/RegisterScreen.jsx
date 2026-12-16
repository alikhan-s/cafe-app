import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const RegisterScreen = () => {
    const [username, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [mismatch, setMismatch] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault();
        if (submitting) return;
        if (password !== confirmPassword) {
            setMismatch(true);
            document.getElementById('confirmPassword')?.focus();
            return;
        }
        // Block double submits and show progress while the request is in flight.
        setSubmitting(true);
        const success = await register(username, email, password);
        if (success) {
            navigate('/');
        } else {
            setSubmitting(false);
        }
    };

    const inputClass = (invalid) =>
        `w-full px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 ${
            invalid ? 'border-red-500 focus:ring-red-500' : 'focus:ring-yellow-500'
        }`;

    return (
        <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6 text-center">Register</h1>
            <form onSubmit={submitHandler} aria-busy={submitting}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
                        Name
                    </label>
                    <input
                        type="text"
                        id="username"
                        autoComplete="name"
                        required
                        placeholder="Enter name"
                        className={inputClass(false)}
                        value={username}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>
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
                        className={inputClass(false)}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                        Password
                    </label>
                    <input
                        type="password"
                        id="password"
                        autoComplete="new-password"
                        required
                        placeholder="Enter password"
                        className={inputClass(false)}
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setMismatch(false);
                        }}
                    />
                </div>
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirmPassword">
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        id="confirmPassword"
                        autoComplete="new-password"
                        required
                        placeholder="Confirm password"
                        aria-invalid={mismatch}
                        aria-describedby={mismatch ? 'confirmPassword-error' : undefined}
                        className={inputClass(mismatch)}
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setMismatch(false);
                        }}
                    />
                    {mismatch && (
                        <p id="confirmPassword-error" role="alert" className="mt-2 text-sm text-red-600">
                            Passwords do not match.
                        </p>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-wait"
                >
                    {submitting ? 'Creating account…' : 'Register'}
                </button>
            </form>
            <div className="mt-4 text-center">
                <p className="text-gray-600 text-sm">
                    Have an account?{' '}
                    <Link to="/login" className="text-yellow-700 hover:text-yellow-800 font-semibold underline underline-offset-2">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterScreen;
