"use client"
import { RestaurantCard } from "@/components";
import Loader from "@/components/general/Loader";
import {
  mapToRestaurant,
  Restaurant,
  RestaurantsResponse,
} from "@/components/mainPage/RestaurantMain";
import axios from "axios";
import React, { useEffect, useState } from "react";

const Page = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Change this if your API base differs, or set NEXT_PUBLIC_API_BASE_URL in .env.local

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRestaurants() {
      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<RestaurantsResponse>(
          `/api/restaurant`,
          {
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
          }
        );
        console.log(data);
        const items = (data?.restaurants ?? []).map(mapToRestaurant);
        setRestaurants(items);
      } catch (err: unknown) {
        if (axios.isCancel(err)) return;
        setError(
          (err as Error)?.message || "Failed to fetch restaurants. Try again."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurants();
    return () => controller.abort();
  }, []);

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
      <div className="py-16 w-full text-center">
        <p className="mb-3 text-destructive">{error}</p>
        <button
          onClick={() => location.reload()}
          className="underline underline-offset-4"
        >
          Reload
        </button>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="py-16 w-full text-center">
        <p className="text-muted-foreground text-sm">No restaurants found.</p>
      </div>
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
    <div className="gap-5 grid grid-cols-4 mx-[10%] my-10">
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
