'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Info,
  ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import Loader from '@/components/general/Loader';

/* ---------- Types ---------- */
interface Chef {
  _id: string;
  name: string;   // slug (e.g., "gordon-ramsay")
  bio: string;
  image: string;
}

type NoticeType = 'success' | 'error' | 'info';
type Notice = { type: NoticeType; text: string };

/* ---------- Helpers ---------- */
const normalizeName = (name: string) =>
  name.toLowerCase().trim().replace(/\s+/g, '-');

const formatNameForDisplay = (slug: string) =>
  slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

/* ---------- Component ---------- */
export default function ChefManagementPage() {
  const { resName } = useParams();

  const [chefs, setChefs] = useState<Chef[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // modal form
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [originalName, setOriginalName] = useState('');
  const [formData, setFormData] = useState<Partial<Chef>>({});

  // notices
  const [notice, setNotice] = useState<Notice | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const showNotice = (n: Notice, ms = 2800) => {
    setNotice(n);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(null), ms);
  };

  /* ---------- Data ---------- */
  const fetchChefs = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setErr(null);
      const res = await fetch(`/api/restaurant/${resName}/chef`, { signal });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch chefs.');
      setChefs(Array.isArray(data.chefs) ? data.chefs : []);
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setErr((e as Error)?.message || 'Failed to load chefs.');
      setChefs([]);
    } finally {
      setLoading(false);
    }
  }, [resName]);

  useEffect(() => {
    const c = new AbortController();
    fetchChefs(c.signal);
    return () => c.abort();
  }, [fetchChefs]);

  /* ---------- Actions ---------- */
  const openAddForm = () => {
    setFormData({});
    setEditMode(false);
    setShowForm(true);
  };

  const openEditForm = (chef: Chef) => {
    setFormData(chef);
    setOriginalName(chef.name); // already normalized
    setEditMode(true);
    setShowForm(true);
  };

  const handleDelete = async (chefName: string) => {
    const ok = confirm(`Delete "${formatNameForDisplay(chefName)}"?`);
    if (!ok) return;
    try {
      const res = await fetch(`/api/restaurant/${resName}/chef`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: chefName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Delete failed.');

      showNotice({ type: 'success', text: 'Chef deleted' });
      setChefs(prev => prev.filter(c => c.name !== chefName));
    } catch (e) {
      showNotice({ type: 'error', text: (e as Error)?.message || 'Delete failed' });
    }
  };

  const handleSubmit = async () => {
    const { name, bio, image } = formData;

    if (!name || !bio || !image) {
      showNotice({ type: 'info', text: 'Name, bio, and image are required.' });
      return;
    }

    const normalizedName = normalizeName(name);

    const endpoint = editMode
      ? `/api/restaurant/${resName}/chef/editChef`
      : `/api/restaurant/${resName}/chef`;

    const method = editMode ? 'PATCH' : 'POST';

    const payload = editMode
      ? {
          originalName: normalizeName(originalName),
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
      if (!res.ok) throw new Error(data?.message || 'Save failed.');

      showNotice({ type: 'success', text: data?.message || (editMode ? 'Chef updated.' : 'Chef added.') });
      setShowForm(false);
      setFormData({});
      setEditMode(false);
      fetchChefs();
    } catch (e) {
      showNotice({ type: 'error', text: (e as Error)?.message || 'Save failed' });
    }
  };

  /* ---------- UI helpers ---------- */
  const bannerClasses =
    notice?.type === 'success'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : notice?.type === 'error'
      ? 'bg-red-50 text-red-700 ring-red-200'
      : 'bg-orange-50 text-orange-700 ring-orange-200';
  const BannerIcon =
    notice?.type === 'success' ? CheckCircle2 : notice?.type === 'error' ? XCircle : Info;

  /* ---------- Render ---------- */
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link
            href={`/${resName}/dashboard`}
            className="hover:bg-gray-100 mr-3 p-2 rounded-lg"
            aria-label="Back to dashboard"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <h1 className="font-bold text-3xl tracking-tight">Chef Management</h1>
        </div>

        <button
          className="flex items-center gap-2 bg-Forange hover:bg-Fbrown px-4 py-2 rounded-lg font-medium text-white transition"
          onClick={openAddForm}
        >
          <Plus className="w-4 h-4" />
          Add Chef
        </button>
      </div>

      {/* Notice */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-4 flex items-center gap-2 px-3 py-2 rounded-xl text-sm shadow-sm ring-1 ${bannerClasses}`}
        >
          <BannerIcon className="w-4 h-4" />
          <span>{notice.text}</span>
        </div>
      )}

      {/* States */}
      {loading ? (
        <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Chefs Management
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Fetching Chefs details…
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
      ) : err ? (
        <div className="bg-red-50 px-4 py-6 border border-red-200 rounded-xl text-red-700 text-center">
          <div className="flex justify-center mb-2">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="font-medium">We couldn’t load your chefs.</p>
          <p className="opacity-80 mt-1 text-sm">{err}</p>
          <button
            onClick={() => fetchChefs()}
            className="bg-red-600 hover:bg-red-700 mt-4 px-4 py-2 rounded-md text-white text-sm"
          >
            Retry
          </button>
        </div>
      ) : chefs.length === 0 ? (
        <div className="bg-white shadow-sm p-10 border border-gray-300 border-dashed rounded-2xl text-center">
          <div className="flex justify-center items-center bg-Forange/10 mx-auto mb-3 rounded-full w-12 h-12 text-Forange">
            <Plus className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-gray-900">No chefs yet</h3>
          <p className="mt-1 text-gray-600 text-sm">Add your first chef to showcase your team.</p>
          <button
            className="bg-Forange hover:bg-Fbrown mt-5 px-4 py-2 rounded-lg font-medium text-white transition"
            onClick={openAddForm}
          >
            Add Chef
          </button>
        </div>
      ) : (
        <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {chefs.map(chef => (
            <div
              key={chef._id}
              className="group bg-white shadow-sm hover:shadow-md border border-gray-200 rounded-2xl overflow-hidden transition-shadow"
            >
              <div className="relative bg-gray-50 aspect-video">
                {chef.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={chef.image} alt={chef.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex justify-center items-center w-full h-full">
                    <ImageIcon className="w-10 h-10 text-gray-400" />
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-lg">
                  {formatNameForDisplay(chef.name)}
                </h3>
                <p className="mt-1 text-gray-600 text-sm line-clamp-3">
                  {chef.bio || 'No bio available.'}
                </p>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openEditForm(chef)}
                    className="flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(chef.name)}
                    className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="z-50 fixed inset-0 flex justify-center items-center bg-black/40 p-4">
          <div className="relative bg-white shadow-xl p-6 rounded-2xl w-full max-w-xl">
            <button
              className="top-3 right-3 absolute text-gray-400 hover:text-gray-600"
              onClick={() => setShowForm(false)}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="mb-4 font-bold text-xl">
              {editMode ? `Edit Chef: ${formatNameForDisplay(formData.name || '')}` : 'Add New Chef'}
            </h2>

            <div className="gap-4 grid grid-cols-1">
              <div>
                <label className="block mb-1 font-medium text-gray-700 text-sm">Name</label>
                <input
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  placeholder="e.g. gordon-ramsay"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
                <p className="mt-1 text-gray-500 text-xs">
                  Will be normalized to lowercase-with-dashes
                </p>
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700 text-sm">Bio</label>
                <textarea
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  rows={4}
                  placeholder="Short bio"
                  value={formData.bio || ''}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700 text-sm">Image URL</label>
                <input
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  placeholder="https://…"
                  value={formData.image || ''}
                  onChange={e => setFormData({ ...formData, image: e.target.value })}
                />
                {formData.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={formData.image}
                    alt="preview"
                    className="mt-2 border rounded-lg w-full max-h-44 object-cover"
                  />
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                className="hover:bg-gray-50 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                onClick={() => {
                  setShowForm(false);
                  setFormData({});
                  setEditMode(false);
                }}
              >
                Cancel
              </button>
              <button
                className="bg-Forange hover:bg-Fbrown px-5 py-2 rounded-lg font-semibold text-white transition-colors"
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
