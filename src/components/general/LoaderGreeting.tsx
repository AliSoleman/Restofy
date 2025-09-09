"use client";

interface LoaderGreetingProps {
  restaurantName?: string;
}

export default function LoaderGreeting({ restaurantName }: LoaderGreetingProps) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6 animate-fade-in-up">
      {/* Logo/Brand */}
      <div className="flex items-center space-x-2 sm:space-x-3 animate-float">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-Forange rounded-full flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-lg sm:text-xl">
            {restaurantName ? restaurantName.charAt(0).toUpperCase() : 'R'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-Fbrown font-robo drop-shadow-sm">
          {restaurantName ? (
            <>
              {restaurantName.split(' ')[0]}
              <span className="text-Forange">
                {restaurantName.split(' ').slice(1).join(' ')}
              </span>
            </>
          ) : (
            <>
              Resto<span className="text-Forange">fy</span>
            </>
          )}
        </h1>
      </div>
      
      {/* Loading Animation */}
      <div className="flex flex-col items-center space-y-3 sm:space-y-4">
        <div className="relative">
          <span className="relative inline-block text-lg sm:text-xl lg:text-2xl font-semibold text-Fbrown tracking-wider font-robo before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:overflow-hidden before:text-Forange before:content-['Loading...'] before:animate-loader">
            Loading...
          </span>
        </div>
        
        {/* Progress Dots */}
        <div className="flex space-x-1.5 sm:space-x-2">
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-Forange rounded-full animate-bounce"></div>
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-Forange rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-Forange rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
      
      {/* Welcome Message */}
      <p className="text-FdarkGray text-sm sm:text-base lg:text-lg font-medium text-center max-w-xs sm:max-w-sm px-2">
        {restaurantName 
          ? `Welcome to ${restaurantName} - Delicious food awaits!`
          : "Welcome to the best restaurant experience"
        }
      </p>
    </div>
  );
}
