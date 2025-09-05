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
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Restaurant
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Our restaurants an unforgettable dining experience
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center p-6 min-h-[60vh]">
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
      <FetchStateCard
      variant="empty"
      title="There are no restaurants yet"
      message="Stay tuned and come back later to browse our amazing collection!"
      action={{ label: "Home page", href: "/" }}
      className="py-16"
    />
    );
  }

  return (
    <>
      <div className="flex justify-center items-center mb-0">
        <div>
          <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
            Restaurant
          </h1>
          <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
            Our restaurants an unforgettable dining experience
          </h2>
        </div>
      </div>

      <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mx-[10%] my-10">
        {restaurants.map((res) => (
          <div key={res.id} className="p-1 w-full">
            <RestaurantCard
              image={res.image || ""}
              client={String(res.client || 0)}
              dish={String(res.dish || 0)}
              link={res.link}
              name={res.name}
              starNum={String(res.starNum)}
            />
          </div>
        ))}
      </div>
    </>
  );
};

export default Page;
