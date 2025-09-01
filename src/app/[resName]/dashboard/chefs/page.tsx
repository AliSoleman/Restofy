'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Chef {
    _id: string;
    name: string;
    bio: string;
    image: string;
}

export default function ChefManagementPage() {
    const { resName } = useParams();
    const [chefs, setChefs] = useState<Chef[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [showForm, setShowForm] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [originalName, setOriginalName] = useState('');
    const [formData, setFormData] = useState<Partial<Chef>>({});

    useEffect(() => {
        fetchChefs();
    }, [resName]);
    function normalizeName(name: string): string {
        return name.toLowerCase().trim().replace(/\s+/g, '-');
    }

    function formatNameForDisplay(slug: string): string {
        return slug
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }


    const fetchChefs = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/restaurant/${resName}/chef`);
            const data = await res.json();

            if (!res.ok) throw new Error(data.message || 'Failed to fetch chefs');
            setChefs(Array.isArray(data.chefs) ? data.chefs : []);
            setErrorMsg(null);
        } catch (error: any) {
            setErrorMsg(error.message || 'Error loading chefs');
            setChefs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (chefName: string) => {
        const confirmDelete = confirm(`Are you sure you want to delete "${chefName}"?`);
        if (!confirmDelete) return;

        try {
            const res = await fetch(`/api/restaurant/${resName}/chef`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: chefName }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            fetchChefs();
        } catch (error: any) {
            alert(error.message);
        }
    };

    const handleSubmit = async () => {
        const { name, bio, image } = formData;

        if (!name || !bio || !image) {
            alert('All fields are required.');
            return;
        }

        // 👇 Normalize name for backend
        const normalizedName = normalizeName(name);

        const endpoint = editMode
            ? `/api/restaurant/${resName}/chef/editChef`
            : `/api/restaurant/${resName}/chef`;

        const method = editMode ? 'PATCH' : 'POST';

        const payload = editMode
            ? {
                originalName: normalizeName(originalName), // in case original was formatted
                updatedChef: { name: normalizedName, bio, image },
            }
            : { name: normalizedName, bio, image };

        try {
            const res = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            alert(data.message || (editMode ? 'Chef updated.' : 'Chef added.'));
            setShowForm(false);
            setFormData({});
            setEditMode(false);
            fetchChefs();
        } catch (error: any) {
            alert(error.message);
        }
    };


    const openAddForm = () => {
        setFormData({});
        setEditMode(false);
        setShowForm(true);
    };

    const openEditForm = (chef: Chef) => {
        setFormData(chef);
        setOriginalName(chef.name); // this is already normalized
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
                <h1 className="text-3xl font-bold text-gray-800">Chef Management</h1>
            </div>

            <button
                className="bg-blue-600 text-white px-4 py-2 rounded mb-6"
                onClick={openAddForm}
            >
                + Add Chef
            </button>

            {loading ? (
                <p>Loading chefs...</p>
            ) : errorMsg ? (
                <p className="text-red-500">{errorMsg}</p>
            ) : chefs.length === 0 ? (
                <p className="text-gray-500">No chefs found. Add one above.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {chefs.map((chef) => (
                        <div
                            key={chef._id}
                            className="bg-white shadow-md rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300"
                        >
                            {chef.image && (
                                <img
                                    src={chef.image}
                                    alt={chef.name}
                                    className="w-full h-40 object-cover"
                                />
                            )}
                            <div className="p-4">
                                <h3 className="text-xl font-bold text-gray-800 mb-1">
                                    {formatNameForDisplay(chef.name)}
                                </h3>

                                <p className="text-gray-600 text-sm mb-4">{chef.bio || 'No bio available.'}</p>
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => openEditForm(chef)}
                                        className="text-yellow-600 hover:underline text-sm"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(chef.name)}
                                        className="text-red-600 hover:underline text-sm"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* MODAL FORM */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-lg relative">
                        <h2 className="text-xl font-bold mb-4">
                            {editMode ? `Edit Chef: ${formData.name}` : 'Add New Chef'}
                        </h2>

                        <div className="space-y-4">
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Name"
                                value={formData.name || ''}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            <textarea
                                className="w-full border p-2 rounded"
                                placeholder="Bio"
                                value={formData.bio || ''}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                            />
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Image URL"
                                value={formData.image || ''}
                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                            />
                        </div>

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
