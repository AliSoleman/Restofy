"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import RestaurantCard from "./RestaurantCard";
import { Button } from "../ui/button";
import Link from "next/link";

/** ---- API & UI types in this file ---- */
export type RestaurantApiItem = {
  _id: string;
  name: string;
  email?: string;
  logo?: string;      // image URL
  rate?: number;      // star rating (0–5)
  totalUse5?: number; // clients? (from your screenshot)
  snackCount?: number;
};

export type RestaurantsResponse = {
  restaurants: RestaurantApiItem[];
};

export type Restaurant = {
  id: string;
  name: string;
  image?: string;
  starNum: number;
  client?: number;
  dish?: number;
  link: string;
};
export const mapToRestaurant = (r: RestaurantApiItem): Restaurant => ({
  id: r._id,
  name: r.name,
  image: r.logo||'/resources/Restaurant1.webp',
  starNum: r.rate ?? 0,
  client: r.totalUse5 ?? 0,
  dish: r.snackCount ?? 0,
  link: r.email ?? '',
});

const RestaurantMain: React.FC = () => {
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
        console.log(data)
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
      <div className="flex items-center mb-6">
        
        <h1 className="font-bold text-gray-800 text-2xl">Restaurants</h1>
      </div>
      <div className="flex justify-center items-center h-64">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin"></div>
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
    <div>
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Restaurant
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          Our restaurants an unforgettable dining experience
        </h2>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-[72.5%]">
        <CarouselContent>
          {restaurants.map((res) => (
            <CarouselItem key={res.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1 w-full">
                <RestaurantCard
                  image={res.image || ''}
                  client={String(res.client || 0)}
                  dish={String(res.dish || 0)}
                  link={res.link}
                  name={res.name}
                  starNum={String(res.starNum)}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="!bg-transparent -ml-5 !border-0 text-Forange text-9xl" />
        <CarouselNext className="!bg-transparent -mr-5 !border-0 text-Forange text-9xl" />
      </Carousel>
      <div className="flex justify-end items-center w-full">
      <Button variant={'default'} className='bg-Forange hover:bg-Fbrown m-3 mt-[50px] mr-[150px] px-[40px] py-[20px] font-semibold text-white text-base transition-colors duration-500 ease-in-out cursor-pointer'>
          <Link href={'/restaurants'}  >
              See All               
          </Link>
      </Button>
      </div>    
    </div>
  );
};

export default RestaurantMain;
