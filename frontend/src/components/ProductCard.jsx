import React from 'react';
import { FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../context/useCart';
import { toast } from 'react-toastify';

const formatPrice = (value) => `$${Number(value).toFixed(2)}`;

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();

    const handleAddToCart = () => {
        addToCart(product);
        toast.success(`${product.name} added to cart`);
    };

    return (
        <article className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
            <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="w-full h-48 object-cover"
            />
            <div className="p-4 flex flex-col flex-grow">
                {product.category && (
                    <span className="text-xs font-semibold text-yellow-700 mb-1">{product.category}</span>
                )}
                <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                {product.description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{product.description}</p>
                )}
                <div className="flex justify-between items-center mt-auto pt-4">
                    <span className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        aria-label={`Add ${product.name} to cart`}
                        className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors duration-200"
                    >
                        <FaShoppingCart aria-hidden="true" />
                        Add
                    </button>
                </div>
            </div>
        </article>
    );
};

export default ProductCard;
