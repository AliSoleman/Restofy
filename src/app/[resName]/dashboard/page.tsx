// src/app/dashboard/page.tsx
'use client';

import Link from 'next/link';
import { useRouter , useParams } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const params = useParams();
  const resName = params.resName as string;
  const managementCards = [
    {
      title: 'Restaurant Management',
      description: 'Edit your restaurant information, update logo, and manage open/closed status',
      href: `/${resName}/dashboard/restaurant`,
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
        </svg>
      )
    },
    {
      title: 'Chef Management',
      description: 'Create, view, edit, and delete chefs in your restaurant',
      href: `/${resName}/dashboard/chefs`,
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    {
      title: 'Snack Management',
      description: 'Create, view, edit, and delete snacks in your menu',
      href: `/${resName}/dashboard/snacks`,
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-800',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      )
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
      <p className="text-gray-600 mb-8">Manage your restaurant, chefs, and menu items</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {managementCards.map((card, index) => (
          <div key={index} className={`p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col ${card.bgColor}`}
            onClick={() => router.push(card.href)}>
            <div className="flex items-center mb-4">
              <div className={`p-2 rounded-full ${card.textColor} bg-opacity-20 mr-4`}>
                {card.icon}
              </div>
              <h2 className={`text-xl font-semibold ${card.textColor}`}>{card.title}</h2>
            </div>
            <p className="text-gray-600 flex-grow mb-4">{card.description}</p>
            <div className="flex justify-between items-center">
              <span className={`font-medium ${card.textColor}`}>Manage →</span>
              <span className="text-xs px-2 py-1 rounded-full bg-white bg-opacity-50">API Ready</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}