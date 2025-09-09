/* eslint-disable no-unused-vars */
import React from 'react';

interface BillingToggleProps {
  billingPeriod: 'monthly' | 'yearly';
  onToggle: (period: 'monthly' | 'yearly') => void;
}

const BillingToggle: React.FC<BillingToggleProps> = ({ billingPeriod, onToggle }) => {
  return (
    <div className="flex justify-center items-center mb-12">
      <span className={`mr-3 ${billingPeriod === 'monthly' ? 'text-gray-800 font-semibold' : 'text-gray-500'}`}>
        Monthly
      </span>
      <button
        onClick={() => onToggle(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
        className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
          billingPeriod === 'yearly' ? 'bg-orange-500' : 'bg-gray-300'
        }`}
      >
        <div
          className={`absolute w-5 h-5 bg-white rounded-full top-1 transition-transform duration-300 ${
            billingPeriod === 'yearly' ? 'transform translate-x-8' : 'transform translate-x-1'
          }`}
        />
      </button>
      <span className={`ml-3 ${billingPeriod === 'yearly' ? 'text-gray-800 font-semibold' : 'text-gray-500'}`}>
        Yearly
        <span className="ml-1 font-bold text-green-600">(-20%)</span>
      </span>
    </div>
  );
};

export default BillingToggle;
