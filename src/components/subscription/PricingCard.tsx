/* eslint-disable no-unused-vars */
import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FaCheck, FaTimes } from 'react-icons/fa';

interface PricingCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  period: string;
  description: string;
  popular: boolean;
  features: string[];
  limitations: string[];
  color: string;
  icon: React.ReactNode;
  onSubscribe: (id: string) => void;
  index: number;
  isLoading?: boolean;
}

const PricingCard: React.FC<PricingCardProps> = ({
  id,
  name,
  price,
  originalPrice,
  period,
  description,
  popular,
  features,
  limitations,
  color,
  icon,
  onSubscribe,
  index,
  isLoading = false
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className={`relative ${popular ? 'scale-105' : ''}`}
    >
      {popular && (
        <div className="-top-4 left-1/2 z-10 absolute -translate-x-1/2 transform">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 shadow-lg px-6 py-2 rounded-full font-semibold text-white text-sm">
            Most Popular
          </div>
        </div>
      )}
      
      <Card className={`h-full p-8 relative overflow-hidden ${popular ? 'ring-2 ring-orange-500 shadow-2xl' : 'shadow-lg'}`}>
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-full -mr-16 -mt-16`} />
        
        <div className="z-10 relative">
          <div className="flex items-center mb-4">
            <div className={`p-3 rounded-lg bg-gradient-to-r ${color} text-white mr-4`}>
              {icon}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-2xl">{name}</h3>
              <p className="text-gray-600">{description}</p>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-baseline">
              <span className="font-bold text-gray-800 text-4xl">${price}</span>
              <span className="ml-1 text-gray-500">/{period}</span>
            </div>
            {originalPrice && (
              <div className="flex items-center mt-1">
                <span className="text-gray-400 text-lg line-through">${originalPrice}</span>
                <span className="ml-2 font-semibold text-green-600">Save 20%</span>
              </div>
            )}
          </div>

          <Button
            onClick={() => onSubscribe(id)}
            disabled={isLoading}
            className={`w-full mb-6 py-3 font-semibold text-lg transition-all duration-300 ${
              popular
                ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed'
                : 'bg-gray-800 hover:bg-gray-900 text-white disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <div className="flex justify-center items-center">
                <div className="mr-2 border-white border-b-2 rounded-full w-5 h-5 animate-spin"></div>
                Processing...
              </div>
            ) : (
              'Get Started'
            )}
          </Button>

          <div className="space-y-4">
            <h4 className="flex items-center font-semibold text-gray-800">
              <FaCheck className="mr-2 text-green-500" />
              What is Included:
            </h4>
            <ul className="space-y-2">
              {features.map((feature, idx) => (
                <li key={idx} className="flex items-center text-gray-600">
                  <FaCheck className="flex-shrink-0 mr-3 text-green-500" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {limitations.length > 0 && (
              <div className="mt-4 pt-4 border-gray-200 border-t">
                <h4 className="flex items-center mb-2 font-semibold text-gray-600">
                  <FaTimes className="mr-2 text-gray-400" />
                  Limitations:
                </h4>
                <ul className="space-y-1">
                  {limitations.map((limitation, idx) => (
                    <li key={idx} className="flex items-center text-gray-500 text-sm">
                      <FaTimes className="flex-shrink-0 mr-3 text-gray-400" />
                      <span>{limitation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default PricingCard;
