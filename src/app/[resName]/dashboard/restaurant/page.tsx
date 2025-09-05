'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Restaurant {
  _id?: string;
  name: string;
  logo: string;
  info: string;
  open: boolean;
  title: string;
  subtitle: string;
  facebook?: string;
  email?: string;
  instagram?: string;
  linkedIn?: string;
}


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
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/restaurant/${restaurantName}/editRestaurant`, {
          method: 'GET',
        });

        if (!res.ok) throw new Error('Failed to fetch restaurant data');

        const data = await res.json();

        setRestaurant({
          name: data.restaurant.name,
          logo: data.restaurant.logo || '',
          info: data.restaurant.info || '',
          open: data.restaurant.open,
          title: data.restaurant.title || '',
          subtitle: data.restaurant.subtitle || '',
          facebook: data.restaurant.facebook || '',
          email: data.restaurant.email || '',
          instagram: data.restaurant.instagram || '',
          linkedIn: data.restaurant.linkedIn || '',
        });


        setIsLoading(false);
      } catch (error) {
        console.error('Failed to fetch restaurant data:', error);
        setIsLoading(false);
      }
    };

    fetchRestaurantData();
  }, [restaurantName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    const formattedRestaurant = {
      ...restaurant,
      name: restaurant.name.toLowerCase().replace(/\s+/g, '-'),
    };

    try {
      const res = await fetch(`/api/restaurant/${restaurantName}/editRestaurant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedRestaurant),
      });

      if (!res.ok) throw new Error('Failed to update restaurant');

      const result = await res.json();
      setMessage('Restaurant information updated successfully!');
      const formattedName = restaurant.name.toLowerCase().replace(/\s+/g, '-');
      router.push(`/${formattedName}/dashboard/restaurant`);
    } catch (error) {
      console.error('Failed to update restaurant:', error);
      setMessage('Failed to update restaurant information.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setRestaurant(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link href={`/${params.resName}/dashboard`} className="mr-4 p-2 rounded-lg hover:bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Restaurant Management</h1>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <Link href={`/${params.resName}/dashboard`} className="mr-4 p-2 rounded-lg hover:bg-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">Restaurant Management</h1>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${message.includes('Failed') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Restaurant Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={restaurant.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={restaurant.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter page title"
            />
          </div>

          <div>
            <label htmlFor="subtitle" className="block text-sm font-medium text-gray-700 mb-1">
              Subtitle
            </label>
            <input
              type="text"
              id="subtitle"
              name="subtitle"
              value={restaurant.subtitle}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter subtitle"
            />
          </div>

          <div>
            <label htmlFor="logo" className="block text-sm font-medium text-gray-700 mb-1">
              Logo URL
            </label>
            <input
              type="text"
              id="logo"
              name="logo"
              value={restaurant.logo}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter image URL"
            />
            {restaurant.logo && (
              <div className="mt-2">
                <p className="text-sm text-gray-500 mb-1">Logo Preview:</p>
                <img src={restaurant.logo} alt="Logo preview" className="h-20 object-contain border rounded" />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="info" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="info"
              name="info"
              value={restaurant.info}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter restaurant description"
            />
          </div>
          <div>
            <label htmlFor="facebook" className="block text-sm font-medium text-gray-700 mb-1">
              Facebook URL
            </label>
            <input
              type="text"
              id="facebook"
              name="facebook"
              value={restaurant.facebook || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Facebook URL"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Contact Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={restaurant.email || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label htmlFor="instagram" className="block text-sm font-medium text-gray-700 mb-1">
              Instagram URL
            </label>
            <input
              type="text"
              id="instagram"
              name="instagram"
              value={restaurant.instagram || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Instagram URL"
            />
          </div>

          <div>
            <label htmlFor="linkedIn" className="block text-sm font-medium text-gray-700 mb-1">
              LinkedIn URL
            </label>
            <input
              type="text"
              id="linkedIn"
              name="linkedIn"
              value={restaurant.linkedIn || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter LinkedIn URL"
            />
          </div>


          <div className="flex items-center">
            <input
              type="checkbox"
              id="open"
              name="open"
              checked={restaurant.open}
              onChange={handleChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="open" className="ml-2 block text-sm text-gray-700">
              Restaurant is open
            </label>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              href={`/${params.resName}/dashboard`}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
