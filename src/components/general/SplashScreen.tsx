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
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-Fwhite via-Fpink to-FlightGray transition-all duration-500 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-Forange rounded-full opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-Fbrown rounded-full opacity-10 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-Forange rounded-full opacity-5 animate-pulse" style={{animationDelay: '0.5s'}}></div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center p-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/20">
          <LoaderGreeting restaurantName={restaurantName} />
        </div>
      </div>
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-20 w-4 h-4 bg-Forange rounded-full animate-bounce opacity-60"></div>
      <div className="absolute top-32 right-32 w-3 h-3 bg-Fbrown rounded-full animate-bounce opacity-60" style={{animationDelay: '0.3s'}}></div>
      <div className="absolute bottom-32 left-32 w-5 h-5 bg-Forange rounded-full animate-bounce opacity-60" style={{animationDelay: '0.6s'}}></div>
      <div className="absolute bottom-20 right-20 w-3 h-3 bg-Fbrown rounded-full animate-bounce opacity-60" style={{animationDelay: '0.9s'}}></div>
    </div>
  );
};

export default SplashScreen;
