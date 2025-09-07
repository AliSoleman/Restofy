"use client";

interface LoaderGreetingProps {
  restaurantName?: string;
}

export default function LoaderGreeting({ restaurantName }: LoaderGreetingProps) {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 animate-fade-in-up">
      {/* Logo/Brand */}
      <div className="flex items-center space-x-2 animate-float">
        <div className="w-12 h-12 bg-Forange rounded-full flex items-center justify-center animate-pulse shadow-lg">
          <span className="text-white font-bold text-xl">
            {restaurantName ? restaurantName.charAt(0).toUpperCase() : 'L'}
          </span>
        </div>
        <h1 className="text-4xl font-bold text-Fbrown font-robo drop-shadow-sm">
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
      <div className="flex flex-col items-center space-y-4">
        <div className="relative">
          <span className="relative inline-block text-2xl font-semibold text-Fbrown tracking-wider font-robo before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:overflow-hidden before:text-Forange before:content-['Loading...'] before:animate-loader">
            Loading...
          </span>
        </div>
        
        {/* Progress Dots */}
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-Forange rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-Forange rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-Forange rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
      
      {/* Welcome Message */}
      <p className="text-FdarkGray text-lg font-medium text-center max-w-sm">
        {restaurantName 
          ? `Welcome to ${restaurantName} - Delicious food awaits!`
          : "Welcome to the best restaurant experience"
        }
      </p>
    </div>
  );
}
