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
const snackTypes = ['largeMeals', 'fastFood', 'Sweets', 'Drinks'] as const;
type SnackType = typeof snackTypes[number];

type Snack = {
  _id: string;
  name: string;
  info: string;
  price: number;
  img: string;
  isAvailable: boolean;
  type?: SnackType;
  popular?: boolean;
  discount?: number;
  specialOrder?: boolean;
};

type NoticeType = 'success' | 'error' | 'info';
type Notice = { type: NoticeType; text: string };

/* ---------- Helpers ---------- */
const formatSnackName = (slug: string) =>
  slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const currency = (n: number | string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
    .format(Number(n || 0));

/* ---------- Component ---------- */
export default function SnacksPage() {
  const { resName } = useParams();
  const [snacks, setSnacks] = useState<Snack[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // modal form state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Snack>>({});
  const [editMode, setEditMode] = useState(false);
  const [originalName, setOriginalName] = useState('');

  // notices
  const [notice, setNotice] = useState<Notice | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const showNotice = (n: Notice, ms = 2800) => {
    setNotice(n);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(null), ms);
  };

  const fetchSnacks = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setErr(null);
      const res = await fetch(`/api/restaurant/${resName}`, { signal });
      if (!res.ok) throw new Error('Failed to load snacks.');
      const data = await res.json();
      setSnacks(data.snacks || []);
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setErr((e as Error)?.message || 'Failed to fetch snacks.');
    } finally {
      setLoading(false);
    }
  }, [resName]);

  useEffect(() => {
    const c = new AbortController();
    fetchSnacks(c.signal);
    return () => c.abort();
  }, [fetchSnacks]);

  /* ---------- Actions ---------- */
  const openAddForm = () => {
    setFormData({ isAvailable: true, popular: false, discount: 0 });
    setEditMode(false);
    setShowForm(true);
  };

  const openEditForm = (snack: Snack) => {
    setFormData(snack);
    setOriginalName(snack.name);
    setEditMode(true);
    setShowForm(true);
  };

  const handleDelete = async (snackName: string) => {
    const ok = confirm(`Delete "${formatSnackName(snackName)}"?`);
    if (!ok) return;
    try {
      const res = await fetch(
        `/api/restaurant/${resName}/${encodeURIComponent(snackName)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Delete failed');
      showNotice({ type: 'success', text: 'Snack deleted' });
      setSnacks(prev => prev.filter(s => s.name !== snackName));
    } catch (e) {
      showNotice({ type: 'error', text: (e as Error)?.message || 'Delete failed' });
    }
  };

  const handleSubmit = async () => {
    const { name, info, price, img, isAvailable, type, popular, discount } = formData;

    if (!name || !price || !img) {
      showNotice({ type: 'info', text: 'Name, price, and image are required.' });
      return;
    }

    const normalizedName = name.toLowerCase().replace(/\s+/g, '-');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = {
      name: normalizedName,
      info,
      price,
      img,
      isAvailable: !!isAvailable,
      type,
      popular: !!popular,
      discount: Number(discount ?? 0),
    };

    const url = editMode
      ? `/api/restaurant/${resName}/${encodeURIComponent(originalName)}`
      : `/api/restaurant/${resName}`;

    try {
      const res = await fetch(url, {
        method: editMode ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Save failed');

      showNotice({ type: 'success', text: data.message || 'Saved!' });
      setShowForm(false);
      setFormData({});
      setEditMode(false);
      fetchSnacks();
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
          <h1 className="font-bold text-3xl tracking-tight">Snack Management</h1>
        </div>

        <button
          className="flex items-center gap-2 bg-Forange hover:bg-Fbrown px-4 py-2 rounded-lg font-medium text-white transition"
          onClick={openAddForm}
        >
          <Plus className="w-4 h-4" />
          Add Snack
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

      {/* Content states */}
      {loading ? (
       <div className="py-10">
       <div className="flex justify-center items-center mb-6">
         <div>
           <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
             Snacks Management
           </h1>
           <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
             Fetching Snacks details…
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
          <p className="font-medium">We couldn’t load your snacks.</p>
          <p className="opacity-80 mt-1 text-sm">{err}</p>
          <button
            onClick={() => fetchSnacks()}
            className="bg-red-600 hover:bg-red-700 mt-4 px-4 py-2 rounded-md text-white text-sm"
          >
            Retry
          </button>
        </div>
      ) : snacks.length === 0 ? (
        <div className="bg-white shadow-sm p-10 border border-gray-300 border-dashed rounded-2xl text-center">
          <div className="flex justify-center items-center bg-Forange/10 mx-auto mb-3 rounded-full w-12 h-12 text-Forange">
            <Plus className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-gray-900">No snacks yet</h3>
          <p className="mt-1 text-gray-600 text-sm">
            Add your first snack to start building the menu.
          </p>
          <button
            className="bg-Forange hover:bg-Fbrown mt-5 px-4 py-2 rounded-lg font-medium text-white transition"
            onClick={openAddForm}
          >
            Add Snack
          </button>
        </div>
      ) : (
        <ul className="gap-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 mt-4">
          {snacks.map(snack => (
            <li
              key={snack._id}
              className="group flex flex-col bg-white shadow-sm hover:shadow-md border border-gray-200 rounded-2xl overflow-hidden transition-shadow"
            >
              {/* Image */}
              <div className="relative bg-gray-50 aspect-video">
                {snack.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={snack.img}
                    alt={snack.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex justify-center items-center w-full h-full">
                    <ImageIcon className="w-10 h-10 text-gray-400" />
                  </div>
                )}

                {/* Ribbons */}
                <div className="top-3 left-3 absolute flex gap-2">
                  {snack.popular && (
                    <span className="bg-amber-500/90 px-2 py-0.5 rounded-full font-medium text-white text-xs">
                      Popular
                    </span>
                  )}
                  {snack.discount && snack.discount > 0 && (
                    <span className="bg-emerald-600/90 px-2 py-0.5 rounded-full font-medium text-white text-xs">
                      {snack.discount}% OFF
                    </span>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col flex-1 p-4">
                <div className="flex justify-between items-start gap-3">
                  <h2 className="font-semibold text-gray-900 text-lg">
                    {formatSnackName(snack.name)}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      snack.isAvailable
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                    title={snack.isAvailable ? 'Available' : 'Unavailable'}
                  >
                    {snack.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                {snack.type && (
                  <p className="mt-1 text-gray-500 text-xs">Type: {snack.type}</p>
                )}

                {snack.info && (
                  <p className="mt-2 text-gray-600 text-sm line-clamp-3">{snack.info}</p>
                )}

                <div className="flex justify-between items-center mt-3">
                  <div className="font-semibold text-Forange">{currency(snack.price)}</div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openEditForm(snack)}
                    className="flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(snack.name)}
                    className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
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

            <h2 className="mb-5 font-bold text-xl">
              {editMode ? `Edit: ${formatSnackName(formData.name || '')}` : 'Add New Snack'}
            </h2>

            <div className="gap-4 grid grid-cols-1 md:grid-cols-2">
              {/* Name */}
              <div className="md:col-span-1">
                <label className="block mb-1 font-medium text-gray-700 text-sm">Name</label>
                <input
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. spicy-chicken-burger"
                />
                <p className="mt-1 text-gray-500 text-xs">
                  Will be saved as a slug (lowercase-with-dashes)
                </p>
              </div>

              {/* Price */}
              <div className="md:col-span-1">
                <label className="block mb-1 font-medium text-gray-700 text-sm">Price ($)</label>
                <input
                  type="number"
                  min={0}
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  value={formData.price ?? ''}
                  onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  placeholder="12.99"
                />
              </div>

              {/* Image URL */}
              <div className="md:col-span-2">
                <label className="block mb-1 font-medium text-gray-700 text-sm">Image URL</label>
                <input
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  value={formData.img || ''}
                  onChange={e => setFormData({ ...formData, img: e.target.value })}
                  placeholder="https://…"
                />
                {formData.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={formData.img}
                    alt="preview"
                    className="mt-2 border rounded-lg w-full max-h-44 object-cover"
                  />
                )}
              </div>

              {/* Info */}
              <div className="md:col-span-2">
                <label className="block mb-1 font-medium text-gray-700 text-sm">Info</label>
                <textarea
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  rows={3}
                  value={formData.info || ''}
                  onChange={e => setFormData({ ...formData, info: e.target.value })}
                  placeholder="Short description of the snack"
                />
              </div>

              {/* Type */}
              <div className="md:col-span-1">
                <label className="block mb-1 font-medium text-gray-700 text-sm">Type</label>
                <select
                  className="bg-white px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  value={formData.type || ''}
                  onChange={e => setFormData({ ...formData, type: e.target.value as SnackType })}
                >
                  <option value="">Select type</option>
                  {snackTypes.map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Discount */}
              <div className="md:col-span-1">
                <label className="block mb-1 font-medium text-gray-700 text-sm">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 w-full"
                  value={formData.discount ?? ''}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      discount: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-2 md:col-span-1">
                <input
                  id="available"
                  type="checkbox"
                  checked={formData.isAvailable || false}
                  onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="border-gray-300 rounded focus:ring-Forange text-Forange"
                />
                <label htmlFor="available" className="text-sm">Available</label>
              </div>
              <div className="flex items-center gap-2 md:col-span-1">
                <input
                  id="popular"
                  type="checkbox"
                  checked={formData.popular || false}
                  onChange={e => setFormData({ ...formData, popular: e.target.checked })}
                  className="border-gray-300 rounded focus:ring-Forange text-Forange"
                />
                <label htmlFor="popular" className="text-sm">Popular</label>
              </div>
            </div>

            {/* Actions */}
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
                onClick={handleSubmit}
                className="bg-Forange hover:bg-Fbrown px-5 py-2 rounded-lg font-semibold text-white transition-colors"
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
