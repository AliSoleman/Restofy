"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";

import type { SpecialOffersType } from "@/types/restypes";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";
import TheCardDemo from "./TheCardDemo";

/* -------- Types -------- */
type SnackApiItem = {
  _id: string;
  restaurant: string;
  type?: string;
  name: string;
  info?: string;
  img?: string;
  price: number;
  discount?: number;
  numberOfUser?: number;
  rate?: number;
  isAvailable?: boolean;
  popular?: boolean;
  specialorder?: boolean;
};

type SnacksResponse = { snacks: SnackApiItem[] };

/* -------- Mapper to TheCard props -------- */
const toCard = (s: SnackApiItem): SpecialOffersType => {
  const hasDiscount = (s.discount ?? 0) > 0;
  const newPrice = hasDiscount ? Math.max(0, s.price - (s.discount ?? 0)) : s.price;

  return {
    image: s.img || "/resources/spf6.webp",
    offer: hasDiscount,
    price: Number(newPrice.toFixed(2)),
    oldPrice: hasDiscount ? Number(s.price.toFixed(2)) : null,
    description: s.info || "No description",
    buttonText: "Add to cart",
    name: s.name,
    starNum: s.rate != null ? String(s.rate) : "",
    dish: "",
    client: s.numberOfUser != null ? `+${s.numberOfUser}` : "",
    link: s._id,
  };
};

/* -------- Mock Data -------- */
const MOCK_SNACKS: SnackApiItem[] = [
  {
    _id: "snk-001",
    restaurant: "restofy",
    type: "largeMeals",
    name: "Herb Roasted Chicken",
    info: "Half chicken, garlic herb rub, roasted veggies, jus.",
    img: "/resources/spf6.webp",
    price: 18.5,
    discount: 3,
    numberOfUser: 210,
    rate: 4.6,
    isAvailable: true,
    popular: true,
  },
  {
    _id: "snk-002",
    restaurant: "restofy",
    type: "fastFood",
    name: "Smash Cheddar Burger",
    info: "Dry-aged smash, sharp cheddar, pickles, secret sauce.",
    img: "/resources/spf1.webp",
    price: 12.5,
    numberOfUser: 96,
    rate: 4.6,
    isAvailable: true,
    popular: true,
  },
  {
    _id: "snk-003",
    restaurant: "restofy",
    type: "sweets",
    name: "Basque Cheesecake",
    info: "Burnt top, creamy center, seasonal compote.",
    img: "/resources/spf3.webp",
    price: 7.0,
    discount: 1,
    numberOfUser: 58,
    rate: 4.5,
    isAvailable: true,
    popular: false,
  },
  {
    _id: "snk-004",
    restaurant: "restofy",
    type: "drinks",
    name: "Cold Brew Lemonade",
    info: "Citrus-twist coffee spritz.",
    img: "/resources/spf2.webp",
    price: 4.9,
    numberOfUser: 33,
    rate: 4.3,
    isAvailable: true,
    popular: true,
  },
  // Sakura Kitchen
  {
    _id: "snk-101",
    restaurant: "sakura-kitchen",
    type: "largeMeals",
    name: "Katsu Curry",
    info: "Crispy pork katsu, aromatic curry, steamed rice.",
    img: "/resources/spf4.webp",
    price: 14.9,
    discount: 2,
    numberOfUser: 188,
    rate: 4.7,
    isAvailable: true,
    popular: true,
  },
  {
    _id: "snk-102",
    restaurant: "sakura-kitchen",
    type: "fastFood",
    name: "Chicken Karaage Bun",
    info: "Crispy karaage, yuzu mayo, pickled cabbage.",
    img: "/resources/spf5.webp",
    price: 9.5,
    numberOfUser: 72,
    rate: 4.6,
    isAvailable: true,
    popular: false,
  },
];

/* -------- Demo fetch (no API; no params) -------- */
async function demoFetchSnacks(): Promise<SnacksResponse> {
  await new Promise((r) => setTimeout(r, 600)); // simulate latency
  return { snacks: MOCK_SNACKS.filter((s) => s.isAvailable !== false) };
}

/* ---------------- Component ---------------- */
const PopularResDemo: React.FC = () => {
  const [snacks, setSnacks] = useState<SnackApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchSnacks = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      const { snacks } = await demoFetchSnacks();
      setSnacks(snacks);
    } catch (e: unknown) {
      setErr((e as Error)?.message || "Failed to fetch popular meals (demo).");
      setSnacks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSnacks();
  }, [fetchSnacks]);

  /* filter only popular items */
  const cards = useMemo(
    () => (snacks ?? []).filter((s) => s.popular === true).map(toCard),
    [snacks]
  );

  /* ---------------- UI states ---------------- */
  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Popular
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Our popular meals
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Popular
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Our popular meals
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="error"
          title="We couldn’t load popular meals"
          message={
            <>
              Something went wrong while loading popular meals (demo mode).
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Try again (mock)", onClick: () => fetchSnacks() }}
          className="py-16"
        />
      </>
    );
  }

  if (cards.length === 0) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Popular
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Our popular meals
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="empty"
          title="No popular meals yet"
          message="No popular meals in the mock data. Check back soon!"
          className="py-16"
        />
      </>
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div className="mx-[10%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Popular
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          Our popular meals
        </h2>
      </div>

      <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-10">
        {cards.map((card) => (
          <motion.div
            key={card.link}
            initial={{ x: "100px", y: "100px", opacity: 0 }}
            whileInView={{ x: "0px", y: "0px", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, type: "spring", delay: 0.2 }}
            className="p-1 w-full"
          >
            <TheCardDemo items={card} hrefBase="/demo" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default PopularResDemo;
