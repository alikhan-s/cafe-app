import React, { useState, useEffect, useMemo } from 'react';
import { FaTimes } from 'react-icons/fa';
import axios from '../api/axios';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import Message from '../components/Message';

const HomeScreen = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [keyword, setKeyword] = useState('');
    const [searchedFor, setSearchedFor] = useState('');
    const [category, setCategory] = useState('All');

    const fetchProducts = async (searchKeyword = '') => {
        try {
            setLoading(true);
            const { data } = await axios.get(`/menu?keyword=${searchKeyword}`);
            setProducts(data.menuItems);
            setSearchedFor(searchKeyword);
            setCategory('All');
            setError(null);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadInitialProducts = async () => {
            try {
                const { data } = await axios.get('/menu?keyword=');
                if (!ignore) {
                    setProducts(data.menuItems);
                    setLoading(false);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.response?.data?.message || err.message);
                    setLoading(false);
                }
            }
        };

        loadInitialProducts();
        return () => {
            ignore = true;
        };
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProducts(keyword.trim());
    };

    const clearSearch = () => {
        setKeyword('');
        fetchProducts('');
    };

    // Categories come from the loaded items, so the filter never offers an empty tab.
    const categories = useMemo(() => {
        const set = new Set(products.map((p) => p.category).filter(Boolean));
        return ['All', ...Array.from(set).sort()];
    }, [products]);

    const visibleProducts = category === 'All' ? products : products.filter((p) => p.category === category);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 flex justify-center">
                <form onSubmit={handleSearch} className="flex w-full max-w-md" role="search">
                    <div className="relative w-full">
                        <input
                            type="search"
                            aria-label="Search the menu"
                            placeholder="Search for coffee..."
                            className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-yellow-500 [&::-webkit-search-cancel-button]:hidden"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Escape' && keyword) {
                                    e.preventDefault();
                                    clearSearch();
                                }
                            }}
                        />
                        {(keyword || searchedFor) && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Clear search"
                                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-700 focus:outline-none focus-visible:text-gray-700"
                            >
                                <FaTimes />
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="bg-yellow-600 text-white px-6 py-2 rounded-r-md hover:bg-yellow-700 transition"
                    >
                        Search
                    </button>
                </form>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Our Menu</h1>

            {!loading && !error && categories.length > 2 && (
                <div className="mb-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by category">
                    {categories.map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => setCategory(c)}
                            aria-pressed={category === c}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 ${category === c ? 'bg-yellow-600 border-yellow-600 text-white' : 'bg-white border-gray-300 text-gray-700 hover:border-yellow-600 hover:text-yellow-700'}`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            )}

            {loading ? (
                <Loader />
            ) : error ? (
                <Message variant="danger">{error}</Message>
            ) : visibleProducts.length === 0 ? (
                <div className="text-center py-16 text-gray-600">
                    <p className="text-lg font-medium mb-2">
                        {searchedFor ? `Nothing found for "${searchedFor}".` : 'The menu is empty right now.'}
                    </p>
                    {searchedFor && (
                        <button type="button" onClick={clearSearch} className="text-yellow-700 font-semibold hover:underline">
                            Show the whole menu
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {visibleProducts.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default HomeScreen;
