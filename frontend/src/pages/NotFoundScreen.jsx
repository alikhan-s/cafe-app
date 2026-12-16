import React from 'react';
import { Link, useLocation } from 'react-router-dom';

// Shown for any address the app does not know (old bookmarks, typos, removed
// pages) instead of an empty area between the header and the footer.
const NotFoundScreen = () => {
    const { pathname } = useLocation();

    return (
        <div className="container mx-auto px-4 py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-yellow-700">404</p>
            <h1 className="mt-2 text-3xl font-bold text-gray-800">Page not found</h1>
            <p className="mt-4 text-gray-600">
                We could not find <code className="break-all rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800">{pathname}</code>.
                It may have moved, or the link may have a typo.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Link
                    to="/"
                    className="inline-block rounded-full bg-yellow-600 px-6 py-2 font-medium text-white hover:bg-yellow-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2"
                >
                    Back to the menu
                </Link>
                <Link
                    to="/reserve"
                    className="inline-block rounded-full border border-gray-300 bg-white px-6 py-2 font-medium text-gray-700 hover:border-yellow-600 hover:text-yellow-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2"
                >
                    Book a Table
                </Link>
            </div>
        </div>
    );
};

export default NotFoundScreen;
