'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  Info,
  Instagram,
  Link2,
  Loader2,
  ShieldCheck,
  XCircle,
  Facebook,
} from 'lucide-react';
import Loader from '@/components/general/Loader';

type Restaurant = {
  _id?: string;
  name: string;
  logo: string;
  info: string;
  open: boolean;
  title: string;
  subtitle: string;
  facebook?: string;
  instagram?: string;
  linkedIn?: string;
};

type NoticeType = 'success' | 'error' | 'info';
type Notice = { type: NoticeType; text: string };

const slugify = (s: string) =>
  (s || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '');

export default function RestaurantManagement() {
  const router = useRouter();
  const params = useParams();
  const restaurantName = decodeURIComponent(params.resName as string);

  const [restaurant, setRestaurant] = useState<Restaurant>({
    name: restaurantName,
    logo: '',
    info: '',
    open: true,
    title: '',
    subtitle: '',
    facebook: '',
    instagram: '',
    linkedIn: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fetchErr, setFetchErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formattedSlug = useMemo(() => slugify(restaurant.name), [restaurant.name]);

  const showNotice = (n: Notice, ms = 3500) => {
    setNotice(n);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(null), ms);
  };

  const fetchRestaurantData = useCallback(async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      setFetchErr(null);

      const res = await fetch(
        `/api/restaurant/${encodeURIComponent(restaurantName)}/editRestaurant`,
        { method: 'GET', signal }
      );

      if (!res.ok) throw new Error('Failed to fetch restaurant data');

      const data = await res.json();
      const r = data.restaurant || {};

      setRestaurant({
        name: r.name ?? restaurantName,
        logo: r.logo || '',
        info: r.info || '',
        open: !!r.open,
        title: r.title || '',
        subtitle: r.subtitle || '',
        facebook: r.facebook || '',
        instagram: r.instagram || '',
        linkedIn: r.linkedIn || '',
      });
    } catch (err: unknown) {
      setFetchErr((err as Error)?.message || 'Failed to fetch restaurant data.');
    } finally {
      setIsLoading(false);
    }
  }, [restaurantName]);

  useEffect(() => {
    const c = new AbortController();
    fetchRestaurantData(c.signal);
    return () => c.abort();
  }, [fetchRestaurantData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setNotice(null);

    const formattedRestaurant = {
      ...restaurant,
      name: formattedSlug,
    };

    try {
      const res = await fetch(
        `/api/restaurant/${encodeURIComponent(restaurantName)}/editRestaurant`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formattedRestaurant),
        }
      );

      if (!res.ok) throw new Error('Failed to update restaurant');

      await res.json();
      showNotice({ type: 'success', text: 'Restaurant information updated successfully!' });
      router.push(`/${formattedSlug}/dashboard/restaurant`);
    } catch (error) {
      console.error('Failed to update restaurant:', error);
      showNotice({ type: 'error', text: 'Failed to update restaurant information.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setRestaurant(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? !!checked : value,
    }));
  };

  const bannerClasses =
    notice?.type === 'success'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : notice?.type === 'error'
      ? 'bg-red-50 text-red-700 ring-red-200'
      : 'bg-orange-50 text-orange-700 ring-orange-200';

  const BannerIcon =
    notice?.type === 'success' ? CheckCircle2 : notice?.type === 'error' ? XCircle : Info;

  /* ---------------- Loading ---------------- */
  if (isLoading) {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Restaurant Management
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Fetching restaurant details…
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  /* ---------------- Error ---------------- */
  if (fetchErr) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link
            href={`/${params.resName}/dashboard`}
            className="hover:bg-gray-100 mr-4 p-2 rounded-lg"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="font-bold text-gray-800 text-2xl">Restaurant Management</h1>
        </div>

        <div className="bg-red-50 shadow-sm p-6 rounded-lg ring-1 ring-red-200 text-red-700">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            <p>
              We couldn’t load the restaurant details.{' '}
              <span className="font-medium">Details:</span> {fetchErr}
            </p>
          </div>
          <button
            onClick={() => fetchRestaurantData()}
            className="bg-Forange hover:bg-Fbrown mt-4 px-4 py-2 rounded-md font-semibold text-white transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Normal ---------------- */
  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <Link
          href={`/${params.resName}/dashboard`}
          className="hover:bg-gray-100 mr-4 p-2 rounded-lg"
          aria-label="Back"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="font-bold text-gray-800 text-2xl">Restaurant Management</h1>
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

      <div className="bg-white shadow-sm p-6 rounded-lg ring-1 ring-black/5">
        {/* Header row with logo preview + slug */}
        <div className="flex md:flex-row flex-col md:justify-between md:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex justify-center items-center bg-gray-50 border border-gray-200 rounded-md w-16 h-16 overflow-hidden">
              {restaurant.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={restaurant.logo}
                  alt="Logo preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{restaurant.name || 'Unnamed'}</p>
              <p className="text-gray-500 text-sm">
                Slug:&nbsp;
                <span className="font-mono">{formattedSlug || 'n/a'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full ring-1 ring-gray-200">
            <ShieldCheck className={`w-4 h-4 ${restaurant.open ? 'text-emerald-500' : 'text-gray-400'}`} />
            <span className="text-sm">{restaurant.open ? 'Open' : 'Closed'}</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="gap-6 grid grid-cols-1 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-5">
            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">
                Restaurant Name
              </label>
              <input
                type="text"
                name="name"
                value={restaurant.name}
                onChange={handleChange}
                className="px-4 py-2 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                placeholder="e.g. Golden Spoon"
              />
              <p className="mt-1 text-gray-500 text-xs">
                URL will use: <span className="font-mono">{formattedSlug}</span>
              </p>
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Title</label>
              <input
                type="text"
                name="title"
                value={restaurant.title}
                onChange={handleChange}
                className="px-4 py-2 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                placeholder="Enter page title"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Subtitle</label>
              <input
                type="text"
                name="subtitle"
                value={restaurant.subtitle}
                onChange={handleChange}
                className="px-4 py-2 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                placeholder="Enter subtitle"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Description</label>
              <textarea
                name="info"
                value={restaurant.info}
                onChange={handleChange}
                rows={6}
                className="px-4 py-2 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                placeholder="Describe your restaurant, cuisine, specialties, and story."
              />
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Logo URL</label>
              <input
                type="text"
                name="logo"
                value={restaurant.logo}
                onChange={handleChange}
                className="px-4 py-2 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                placeholder="https://…"
              />
              {restaurant.logo && (
                <div className="mt-2">
                  <p className="mb-1 text-gray-500 text-sm">Logo Preview:</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={restaurant.logo}
                    alt="Logo preview"
                    className="border rounded-md h-20 object-contain"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Facebook URL</label>
              <div className="relative">
                <div className="top-1/2 left-3 absolute -translate-y-1/2">
                  <Facebook className="w-4 h-4 text-blue-600" />
                </div>
                <input
                  type="text"
                  name="facebook"
                  value={restaurant.facebook || ''}
                  onChange={handleChange}
                  className="px-4 py-2 pl-9 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                  placeholder="https://facebook.com/yourpage"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">Instagram URL</label>
              <div className="relative">
                <div className="top-1/2 left-3 absolute -translate-y-1/2">
                  <Instagram className="w-4 h-4 text-pink-500" />
                </div>
                <input
                  type="text"
                  name="instagram"
                  value={restaurant.instagram || ''}
                  onChange={handleChange}
                  className="px-4 py-2 pl-9 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                  placeholder="https://instagram.com/yourpage"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 font-medium text-gray-700 text-sm">LinkedIn URL</label>
              <div className="relative">
                <div className="top-1/2 left-3 absolute -translate-y-1/2">
                  <Link2 className="w-4 h-4 text-sky-600" />
                </div>
                <input
                  type="text"
                  name="linkedIn"
                  value={restaurant.linkedIn || ''}
                  onChange={handleChange}
                  className="px-4 py-2 pl-9 border border-gray-300 focus:border-Forange rounded-lg focus:ring-Forange/30 w-full"
                  placeholder="https://linkedin.com/company/yourpage"
                />
              </div>
            </div>

            {/* Open switch */}
            <div className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">Restaurant is open</p>
                <p className="text-gray-500 text-sm">
                  Toggle to indicate whether you’re currently accepting orders.
                </p>
              </div>

              <label className="inline-flex relative items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="open"
                  checked={restaurant.open}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="peer after:top-[2px] after:left-[2px] after:absolute bg-gray-300 after:bg-white peer-checked:bg-emerald-500 rounded-full after:rounded-full w-11 after:w-5 h-6 after:h-5 after:transition-all peer-checked:after:translate-x-full" />
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 lg:col-span-2 pt-2">
            <Link
              href={`/${params.resName}/dashboard`}
              className="hover:bg-gray-50 px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-Forange hover:bg-Fbrown disabled:opacity-50 px-5 py-2 rounded-lg font-semibold text-white transition-colors"
            >
              {isSaving ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
