"use client";

import React, { useEffect, useState } from "react";
import LoaderGreeting from "./LoaderGreeting";

interface SplashScreenProps {
  onComplete: () => void;
  duration?: number; // in milliseconds
  restaurantName?: string; // for restaurant pages
}

const SplashScreen: React.FC<SplashScreenProps> = ({ 
  onComplete, 
  duration = 3000,
  restaurantName 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      // Add a small delay for fade out animation
      setTimeout(() => {
        onComplete();
      }, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) {
    return null;
  }

  return (
    <div 
      className={` fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-Fwhite via-Fpink to-FlightGray transition-all duration-500 ${
        isVisible ? 'opacity-100 scale-80' : 'opacity-0 scale-80'
      }`}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 sm:-top-40 sm:-right-40 w-40 h-40 sm:w-80 sm:h-80 bg-Forange rounded-full opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 sm:-bottom-40 sm:-left-40 w-40 h-40 sm:w-80 sm:h-80 bg-Fbrown rounded-full opacity-10 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-96 sm:h-96 bg-Forange rounded-full opacity-5 animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 w-full max-w-sm sm:max-w-md lg:max-w-lg mx-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 shadow-2xl border border-white/20 w-full">
          <LoaderGreeting restaurantName={restaurantName} />
        </div>
      </div>
      
      {/* Floating Elements */}
      <div className="absolute top-10 left-10 sm:top-20 sm:left-20 w-3 h-3 sm:w-4 sm:h-4 bg-Forange rounded-full animate-bounce opacity-60"></div>
      <div className="absolute top-16 right-16 sm:top-32 sm:right-32 w-2 h-2 sm:w-3 sm:h-3 bg-Fbrown rounded-full animate-bounce opacity-60" style={{animationDelay: '0.3s'}}></div>
      <div className="absolute bottom-16 left-16 sm:bottom-32 sm:left-32 w-3 h-3 sm:w-5 sm:h-5 bg-Forange rounded-full animate-bounce opacity-60" style={{animationDelay: '0.6s'}}></div>
      <div className="absolute bottom-10 right-10 sm:bottom-20 sm:right-20 w-2 h-2 sm:w-3 sm:h-3 bg-Fbrown rounded-full animate-bounce opacity-60" style={{animationDelay: '0.9s'}}></div>
    </div>
  );
};

export default SplashScreen;
