"use client";

import React, { useCallback, useEffect, useState } from "react";
import TheCardDemo from "./TheCardDemo";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import Loader from "../general/Loader";
import FetchStateCard from "../general/FetchStateCard";
import { SpecialOffersType } from "@/types/restypes";

/** ---------- Types ---------- */
type ChefApiItem = {
  _id: string;
  name: string;
  bio?: string;
  image?: string;
  restaurant?: string; // kept for realism, but unused in /demo
};

/** ---------- Mapper into your existing TheCard type ---------- */
const mapToSpecialOffer = (c: ChefApiItem): SpecialOffersType => ({
  image: c.image || "/resources/chef1.webp",
  offer: false,
  price: null,
  oldPrice: null,
  description: c.bio || "No bio provided",
  buttonText: null, // hide button in TheCard when isChefCard
  name: c.name,
  starNum: "5K", // placeholder
  dish: "+30",   // placeholder stats
  client: "+200",
  link: "#",
});

/** ---------- Mock Data (global for /demo) ---------- */
const MOCK_CHEFS: ChefApiItem[] = [
  {
    _id: "chef-001",
    name: "Lina Haddad",
    bio: "Head Chef — Mediterranean roots, modern plating.",
    image: "/resources/chef1.webp",
    restaurant: "restofy",
  },
  {
    _id: "chef-002",
    name: "Marco S.",
    bio: "Wood-fire specialist. Sourdough, grills, and smoke.",
    image: "/resources/chef2.webp",
    restaurant: "restofy",
  },
  {
    _id: "chef-003",
    name: "Ayaka Morita",
    bio: "Kaiseki-inspired tasting menus with local produce.",
    image: "/resources/chef3.webp",
    restaurant: "sakura-kitchen",
  },
  {
    _id: "chef-004",
    name: "Kenji Tanaka",
    bio: "Ramen whisperer. Broth alchemist.",
    image: "/resources/chef2.webp",
    restaurant: "sakura-kitchen",
  },
];

/** ---------- Demo fetch (no API; no params) ---------- */
async function demoFetchChefs(): Promise<ChefApiItem[]> {
  await new Promise((r) => setTimeout(r, 600)); // simulate latency
  return MOCK_CHEFS;
}

const ChefResDemo: React.FC = () => {
  const [items, setItems] = useState<SpecialOffersType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchChefs = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      const chefs = await demoFetchChefs();
      setItems(chefs.map(mapToSpecialOffer));
    } catch (e: unknown) {
      setErr((e as Error)?.message || "Failed to fetch chefs (demo).");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChefs();
  }, [fetchChefs]);

  /* ---------- Loading ---------- */
  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  /* ---------- Error ---------- */
  if (err) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="error"
          title="We couldn’t load chefs"
          message={
            <>
              Something went wrong while loading chefs (demo mode).
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Try again (mock)", onClick: () => fetchChefs() }}
          className="py-16"
        />
      </>
    );
  }

  /* ---------- Empty ---------- */
  if (items.length === 0) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="empty"
          title="No chefs found"
          message="No chefs in the mock data. Please check back later!"
          className="py-16"
        />
      </>
    );
  }

  /* ---------- Success ---------- */
  return (
    <div className="mx-[10%] max-md:mx-[12.5%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Chef
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          Get to know our chefs
        </h2>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-full">
        <CarouselContent>
          {items.map((chef, idx) => (
            <CarouselItem key={`${chef.name}-${idx}`} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1 w-full">
                <TheCardDemo items={chef} isChefCard />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="!bg-transparent md:-ml-5 !border-0 text-Forange text-9xl" />
        <CarouselNext className="!bg-transparent md:-mr-5 !border-0 text-Forange text-9xl" />
      </Carousel>
    </div>
  );
};

export default ChefResDemo;
