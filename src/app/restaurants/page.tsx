"use client";
import { RestaurantCard } from "@/components";
import Loader from "@/components/general/Loader";
import {
  mapToRestaurant,
  Restaurant,
  RestaurantsResponse,
} from "@/components/mainPage/RestaurantMain";
import FetchStateCard from "@/components/general/FetchStateCard";
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";

const Page = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestaurants = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axios.get<RestaurantsResponse>(`/api/restaurant`, {
        headers: { "Content-Type": "application/json" },
        signal,
      });

      const items = (data?.restaurants ?? []).map(mapToRestaurant);
      setRestaurants(items);
    } catch (err: unknown) {
      if (axios.isCancel(err)) return;
      setError((err as Error)?.message || "Failed to fetch restaurants. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchRestaurants(controller.signal);
    return () => controller.abort();
  }, [fetchRestaurants]);

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-10 font-semibold text-Forange text-xl sm:text-2xl text-center">
              Restaurant
            </h1>
            <h2 className="mt-3 sm:mt-4 mb-8 sm:mb-10 font-semibold text-Fbrown text-xl sm:text-3xl text-center leading-snug">
              Our restaurants — an unforgettable dining experience
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-56 sm:h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center px-4 sm:px-6 lg:px-8 py-8 min-h-[60vh]">
        <div className="mx-auto w-full max-w-xl">
          <FetchStateCard
            variant="error"
            title="We couldn’t load restaurants"
            message={
              <>
                Something went wrong while fetching the list. Please try again.
                <br />
                <span className="font-medium text-red-700">Details:</span> {error}
              </>
            }
            action={{ label: "Retry", onClick: () => fetchRestaurants() }}
            className="py-6"
          />
        </div>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-16 w-full text-center">
        <p className="text-muted-foreground text-sm">No restaurants found.</p>
      </div>
    );
  }

  return (
    <>
      {/* Section header */}
      <div className="flex justify-center items-center mb-2 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl">
          <h1 className="mt-10 font-semibold text-Forange text-xl sm:text-2xl text-center">
            Restaurant
          </h1>
          <h2 className="mt-3 sm:mt-4 mb-6 sm:mb-8 font-semibold text-Fbrown text-xl sm:text-3xl text-center leading-snug">
            Our restaurants — an unforgettable dining experience
          </h2>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 pb-10 max-w-7xl">
        <div
          className="gap-4 sm:gap-5 lg:gap-6 grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
        >
          {restaurants.map((res) => (
            <div key={res.id} className="w-full">
              {/* Wrap card to enforce consistent image aspect on mobile */}
              <div className="bg-white border rounded-xl h-full overflow-hidden">
                <RestaurantCard
                  image={res.image || ""}
                  client={String(res.client || 0)}
                  dish={String(res.dish || 0)}
                  link={res.link}
                  name={res.name}
                  starNum={String(res.starNum)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Page;
