'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type Snack = {
    _id: string;
    name: string;
    info: string;
    price: number;
    img: string;
    isAvailable: boolean;
    type?: string;
    popular?: boolean;
};

export default function SnacksPage() {
    const { resName } = useParams();
    const [snacks, setSnacks] = useState<Snack[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState<Partial<Snack>>({});
    const [editMode, setEditMode] = useState(false);
    const [originalName, setOriginalName] = useState<string>("");

    useEffect(() => {
        fetchSnacks();
    }, [resName]);

    const fetchSnacks = async () => {
        try {
            const res = await fetch(`/api/restaurant/${resName}`);
            const data = await res.json();
            setSnacks(data.snacks || []);
        } catch (error) {
            console.error('Failed to fetch snacks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (snackName: string) => {
        const confirmDelete = confirm(`Are you sure you want to delete "${snackName}"?`);
        if (!confirmDelete) return;

        const res = await fetch(`/api/restaurant/${resName}/${encodeURIComponent(snackName)}`, {
            method: 'DELETE',
        });

        if (res.ok) {
            setSnacks((prev) => prev.filter((s) => s.name !== snackName));
        } else {
            const data = await res.json();
            alert(`Error: ${data.message}`);
        }
    };

    const handleSubmit = async () => {
        const { name, info, price, img, isAvailable, type, popular } = formData;

        if (!name || !price || !img) {
            alert("Name, Price, and Image are required.");
            return;
        }

        const url = editMode
            ? `/api/restaurant/${resName}/${encodeURIComponent(originalName)}`
            : `/api/restaurant/${resName}`;

        const res = await fetch(url, {
            method: editMode ? 'PATCH' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                info,
                price,
                img,
                isAvailable,
                type,
                popular,
            }),
        });

        const data = await res.json();

        if (res.ok) {
            alert(data.message);
            setShowForm(false);
            setFormData({});
            setEditMode(false);
            fetchSnacks();
        } else {
            alert(`Error: ${data.message}`);
        }
    };

    const openAddForm = () => {
        setFormData({});
        setEditMode(false);
        setShowForm(true);
    };

    const openEditForm = (snack: Snack) => {
        setFormData(snack);
        setOriginalName(snack.name);
        setEditMode(true);
        setShowForm(true);
    };
    return (
        <div className="p-6">
            <div className="flex items-center mb-6">
            <Link href={`/${resName}/dashboard`} className="mr-4 p-2 rounded-lg hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </Link>
            <h1 className="text-3xl font-bold mb-4">Snack Management</h1>
            </div>

            <button
                className="bg-blue-600 text-white px-4 py-2 rounded mb-6"
                onClick={openAddForm}
            >
                + Add Snack
            </button>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                    {snacks.map((snack) => (
                        <li
                            key={snack._id}
                            className="border p-4 rounded-lg shadow-sm flex flex-col justify-between"
                        >
                            <div>
                                <h2 className="text-xl font-semibold">{snack.name}</h2>
                                <p className="text-sm text-gray-600">{snack.info}</p>
                                <p className="text-sm mt-1">💵 ${snack.price}</p>
                                <p className="text-sm">
                                    {snack.isAvailable ? '🟢 Available' : '🔴 Unavailable'}
                                </p>
                            </div>
                            <div className="mt-4 flex space-x-2">
                                <button
                                    onClick={() => openEditForm(snack)}
                                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(snack.name)}
                                    className="bg-red-500 text-white px-3 py-1 rounded"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-lg relative">
                        <h2 className="text-xl font-bold mb-4">
                            {editMode ? `Edit: ${formData.name}` : 'Add New Snack'}
                        </h2>

                        {/* FORM */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    className="w-full border p-2 rounded"
                                    value={formData.name || ''}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Info</label>
                                <textarea
                                    className="w-full border p-2 rounded"
                                    value={formData.info || ''}
                                    onChange={(e) => setFormData({ ...formData, info: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                                <input
                                    className="w-full border p-2 rounded"
                                    value={formData.img || ''}
                                    onChange={(e) => setFormData({ ...formData, img: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded"
                                    value={formData.price || ''}
                                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <input
                                    className="w-full border p-2 rounded"
                                    value={formData.type || ''}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                />
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={formData.isAvailable || false}
                                    onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                                />
                                <label className="text-sm font-medium text-gray-700">Available</label>
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={formData.popular || false}
                                    onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                                />
                                <label className="text-sm font-medium text-gray-700">Popular</label>
                            </div>
                        </div>

                        {/* ACTIONS */}
                        <div className="flex justify-end mt-6 space-x-3">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded"
                                onClick={() => {
                                    setShowForm(false);
                                    setFormData({});
                                    setEditMode(false);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-blue-600 text-white rounded"
                                onClick={handleSubmit}
                            >
                                {editMode ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
