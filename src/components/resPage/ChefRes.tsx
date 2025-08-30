"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { TheCard } from "@/components";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { useParams } from "next/navigation";
import { SpecialOffersType } from "@/types/restypes";

/** ---------- API & UI types ---------- */
type ChefApiItem = {
  _id: string;
  name: string;
  bio?: string;
  image?: string;
  restaurant?: string;
};

type ChefsResponse = { chefs: ChefApiItem[] };

/** ---------- Mapper into your existing TheCard type ---------- */
const mapToSpecialOffer = (c: ChefApiItem): SpecialOffersType => ({
  image: "https://i.guim.co.uk/img/media/1c7dbeaaa15c37915cac3ca6d77a81b8d2ed6dd7/516_502_1460_875/master/1460.jpg?width=1900&dpr=2&s=none&crop=none",
  // image: c.image || "/resources/chef1.webp",
  offer: false,
  price: null,
  oldPrice: null,
  description: c.bio || "No bio provided",
  buttonText: null,
  name: c.name,
  starNum: "5K", // 🔸 put real rating if API adds it later
  dish: "+30",   // 🔸 placeholder until backend sends real stats
  client: "+200",
  link: "#",     // 🔸 or maybe link to a detail page
});

/** ---------- Component ---------- */
const ChefRes: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [items, setItems] = useState<SpecialOffersType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChefs = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return;
      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<ChefsResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/chef`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.chefs ?? []).map(mapToSpecialOffer);
        setItems(list);
      } catch (err: unknown) {
        if (axios.isCancel(err)) return;
        setError((err as Error)?.message || "Failed to fetch chefs.");
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchChefs(controller.signal);
    return () => controller.abort();
  }, [fetchChefs]);

  if (loading) {
    return (
      <div className="mx-[10%] p-6">
        <div className="flex items-center mb-6">
          <h1 className="font-bold text-gray-800 text-2xl">Chef</h1>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-[10%] mb-16 py-10 w-full text-center">
        <p className="mb-3 text-destructive">{error}</p>
        <button onClick={() => fetchChefs()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-[10%] mb-16 py-10 w-full text-center">
        <p className="text-muted-foreground text-sm">No chefs found for this restaurant.</p>
      </div>
    );
  }

  return (
    <div className="mx-[10%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">Chef</h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          Get to know our chefs
        </h2>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-[100%]">
        <CarouselContent>
          {items.map((chef, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1 w-full">
                <TheCard items={chef} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="!bg-transparent -ml-5 !border-0 text-Forange text-9xl" />
        <CarouselNext className="!bg-transparent -mr-5 !border-0 text-Forange text-9xl" />
      </Carousel>
    </div>
  );
};

export default ChefRes;
