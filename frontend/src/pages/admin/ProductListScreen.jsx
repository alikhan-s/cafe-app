import React, { useCallback, useEffect, useState } from 'react';
import axios from '../../api/axios';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus, FaTimes } from 'react-icons/fa';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import ConfirmDialog from '../../components/ConfirmDialog';

const formatPrice = (value) => `$${Number(value || 0).toFixed(2)}`;
const inputClass = 'mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm';

const ProductListScreen = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [loadingDelete, setLoadingDelete] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editProductId, setEditProductId] = useState(null);

    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const [image, setImage] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [uploading, setUploading] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/menu');
            setProducts(data.menuItems || data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadProducts = async () => {
            try {
                const { data } = await axios.get('/menu');
                if (!ignore) {
                    setProducts(data.menuItems || data);
                    setLoading(false);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.response?.data?.message || err.message);
                    setLoading(false);
                }
            }
        };

        loadProducts();
        return () => {
            ignore = true;
        };
    }, []);

    // Escape closes the product form, like the delete dialog (not while saving).
    useEffect(() => {
        if (!showModal) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !loadingSave) setShowModal(false);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [showModal, loadingSave]);

    const cancelDelete = useCallback(() => setProductToDelete(null), []);

    const deleteHandler = async () => {
        if (!productToDelete) return;
        try {
            setLoadingDelete(true);
            await axios.delete(`/menu/${productToDelete._id}`);
            toast.success(`${productToDelete.name} deleted`);
            setLoadingDelete(false);
            setProductToDelete(null);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || err.message);
            setLoadingDelete(false);
        }
    };

    // --- MODAL HANDLERS ---

    const openCreateModal = () => {
        setIsEditMode(false);
        setEditProductId(null);
        // Reset form
        setName('');
        setPrice(0);
        setImage('');
        setCategory('');
        setDescription('');

        setShowModal(true);
    };

    const openEditModal = (product) => {
        setIsEditMode(true);
        setEditProductId(product._id);
        // Fill form
        setName(product.name);
        setPrice(product.price);
        setImage(product.image);
        setCategory(product.category);
        setDescription(product.description);

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
    };

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('image', file);
        setUploading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            };

            const { data } = await axios.post('/upload', formData, config);
            setImage(data);
            setUploading(false);
            toast.success('Image uploaded!');
        } catch (err) {
            console.error(err);
            toast.error('Image upload failed');
            setUploading(false);
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        setLoadingSave(true);
        try {
            const productData = {
                name,
                price,
                image,
                category,
                description,
                isAvailable: true // Default to true
            };

            if (isEditMode) {
                await axios.put(`/menu/${editProductId}`, productData);
                toast.success('Product Updated');
            } else {
                await axios.post('/menu', productData);
                toast.success('Product Created');
            }

            setLoadingSave(false);
            closeModal();
            fetchProducts();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || err.message);
            setLoadingSave(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 relative">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Products</h1>
                <button
                    onClick={openCreateModal}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-2 px-4 rounded flex items-center"
                >
                    <FaPlus className="mr-2" /> Create Product
                </button>
            </div>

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
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">NAME</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">PRICE</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">CATEGORY</th>
                                    <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product._id}>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{product._id}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{product.name}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm whitespace-nowrap">{formatPrice(product.price)}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{product.category}</td>
                                        <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => openEditModal(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    title="Edit"
                                                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-1 px-2 rounded border border-gray-300"
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    onClick={() => setProductToDelete(product)}
                                                    aria-label={`Delete ${product.name}`}
                                                    title="Delete"
                                                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
                                                >
                                                    <FaTrash />
                                                </button>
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
                open={Boolean(productToDelete)}
                title="Delete product?"
                confirmLabel="Delete"
                busy={loadingDelete}
                onConfirm={deleteHandler}
                onCancel={cancelDelete}
            >
                <strong className="text-gray-900">{productToDelete?.name}</strong> will be removed from the menu.
                This cannot be undone.
            </ConfirmDialog>

            {/* --- MODAL --- */}
            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Background overlay */}
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={closeModal}></div>

                        {/* Modal Panel */}
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                        {isEditMode ? 'Edit Product' : 'Create Product'}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={loadingSave}
                                        aria-label="Close"
                                        className="p-2 -mr-2 rounded text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500"
                                    >
                                        <FaTimes size={20} aria-hidden="true" />
                                    </button>
                                </div>

                                <form onSubmit={submitHandler} aria-busy={loadingSave}>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700" htmlFor="product-name">Name</label>
                                            <input id="product-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700" htmlFor="product-price">Price, $</label>
                                            {/* step=0.01: with the default step of 1 the browser refused prices like 3.95 */}
                                            <input id="product-price" type="number" inputMode="decimal" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700" htmlFor="product-image">Image</label>
                                            <div className="flex flex-col space-y-2">
                                                <input id="product-image" type="text" value={image} onChange={(e) => setImage(e.target.value)} required className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm" placeholder="Enter image URL" />
                                                <input type="file" accept="image/*" aria-label="Upload an image file" onChange={uploadFileHandler} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-50 file:text-yellow-700 hover:file:bg-yellow-100" />
                                                {uploading && <span className="text-sm text-gray-500" role="status">Uploading…</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700" htmlFor="product-category">Category</label>
                                            <input id="product-category" type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700" htmlFor="product-description">Description</label>
                                            <textarea id="product-description" value={description} onChange={(e) => setDescription(e.target.value)} rows="3" className={inputClass}></textarea>
                                        </div>
                                    </div>
                                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                        <button type="submit" disabled={loadingSave || uploading} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-yellow-600 text-base font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-60 disabled:cursor-wait sm:col-start-2 sm:text-sm">
                                            {loadingSave ? 'Saving…' : uploading ? 'Uploading image…' : isEditMode ? 'Update' : 'Create'}
                                        </button>
                                        <button type="button" onClick={closeModal} disabled={loadingSave} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:mt-0 sm:col-start-1 sm:text-sm">
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductListScreen;
