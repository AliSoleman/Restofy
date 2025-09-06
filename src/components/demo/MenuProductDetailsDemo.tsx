"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import TheCardDemo from "@/components/demo/TheCardDemo"; // use demo card (no API)
import type { SpecialOffersType } from "@/types/restypes";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

/* ----- Types (unchanged) ----- */
type Snack = {
  _id: string;
  restaurant: string;
  type?: string;
  name: string;
  info?: string;
  img?: string;
  price: number;
  /** Discount may be absolute (e.g. 3 => $3 off) OR percent (e.g. 15 => 15%) in real APIs.
   *  We'll robustly detect both in the mapper. */
  discount?: number;
  rate?: number;           // 0..5
  numberOfUser?: number;
  isAvailable?: boolean;
  popular?: boolean;
  specialOrder?: boolean;
};

type Props = {
  resName: string;        // e.g. "restofy"
  currentSnackId: string; // exclude this one
  currentType: string;    // show only same type
};

const PAGE_SIZE = 6;

/* -------------------- Mock data -------------------- */
const MOCK_SNACKS: Snack[] = [
  // Restofy
  { _id: "snk-001", restaurant: "restofy", type: "largeMeals", name: "Herb Roasted Chicken", info: "Half chicken, garlic herb rub, roasted veggies, jus.", img: "/resources/spf6.webp", price: 18.5, discount: 3 /* absolute */, numberOfUser: 210, rate: 4.6, isAvailable: true, popular: true },
  { _id: "snk-002", restaurant: "restofy", type: "fastFood", name: "Smash Cheddar Burger", info: "Dry-aged smash, sharp cheddar, pickles, secret sauce.", img: "/resources/spf1.webp", price: 12.5, numberOfUser: 96, rate: 4.6, isAvailable: true, specialOrder: true, popular: true },
  { _id: "snk-003", restaurant: "restofy", type: "sweets", name: "Basque Cheesecake", info: "Burnt top, creamy center, seasonal compote.", img: "/resources/spf3.webp", price: 7.0, discount: 1 /* absolute */, numberOfUser: 58, rate: 4.5, isAvailable: true },
  { _id: "snk-004", restaurant: "restofy", type: "drinks", name: "Cold Brew Lemonade", info: "Citrus-twist coffee spritz.", img: "/resources/spf2.webp", price: 4.9, numberOfUser: 33, rate: 4.3, isAvailable: true },

  // Sakura Kitchen
  { _id: "snk-101", restaurant: "sakura-kitchen", type: "largeMeals", name: "Katsu Curry", info: "Crispy pork katsu, aromatic curry, steamed rice.", img: "/resources/spf4.webp", price: 14.9, discount: 2 /* absolute */, numberOfUser: 188, rate: 4.7, isAvailable: true },
  { _id: "snk-102", restaurant: "sakura-kitchen", type: "fastFood", name: "Chicken Karaage Bun", info: "Crispy karaage, yuzu mayo, pickled cabbage.", img: "/resources/spf5.webp", price: 9.5, numberOfUser: 72, rate: 4.6, isAvailable: true },
  { _id: "snk-103", restaurant: "sakura-kitchen", type: "sweets", name: "Matcha Tiramisu", info: "Ladyfingers, mascarpone, ceremonial matcha.", img: "/resources/spf6.webp", price: 6.9, numberOfUser: 65, rate: 4.4, isAvailable: true },
];

/* Simulated fetch (no API) */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const slug = (s: string) => (s || "").toLowerCase().trim().replace(/\s+/g, "-");

async function demoFetchSnacks(resName: string): Promise<Snack[]> {
  await sleep(500);
  return MOCK_SNACKS.filter(
    (s) => slug(s.restaurant) === slug(resName) && s.isAvailable !== false
  );
}

/* -------------------- Component -------------------- */
const MenuProductDetailsDemo: React.FC<Props> = ({
  resName,
  currentSnackId,
  currentType,
}) => {
  const [all, setAll] = useState<Snack[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  const fetchSnacks = useCallback(async () => {
    if (!resName) {
      setErr("Missing restaurant name.");
      setAll([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setErr(null);
      const data = await demoFetchSnacks(resName);
      setAll(data);
    } catch (e: unknown) {
      setErr((e as Error)?.message || "Failed to load similar food (demo).");
      setAll([]);
    } finally {
      setLoading(false);
    }
  }, [resName]);

  useEffect(() => {
    fetchSnacks();
  }, [fetchSnacks]);

  // Filter by same type & exclude the current snack
  const filtered = useMemo(
    () =>
      all
        .filter((s) => (s.type ?? "") === (currentType ?? ""))
        .filter((s) => s._id !== currentSnackId),
    [all, currentType, currentSnackId]
  );

  // Robust discount handling: supports absolute or percentage
  function mapSnack(s: Snack): SpecialOffersType {
    const d = typeof s.discount === "number" ? s.discount : 0;

    const price = s.price;
    let oldPrice: number | null = null;

    if (d > 0) {
      if (d > 0 && d < 1) {
        // e.g., 0.15 -> 15% off
        oldPrice = Number((price / (1 - d)).toFixed(2));
      } else if (d >= 1 && d <= 100) {
        // interpret as percent (15 -> 15%)
        oldPrice = Number((price / (1 - d / 100)).toFixed(2));
      } else {
        // interpret as absolute currency (e.g., $3 off)
        oldPrice = Number((price + d).toFixed(2));
      }
    }

    const offer = Boolean(d > 0 || s.popular || s.specialOrder);

    return {
      image: s.img || "/resources/spf4.webp",
      offer,
      price: Number(price.toFixed(2)),
      oldPrice,
      description: s.info || "",
      buttonText: "Order Now",
      name: s.name,
      starNum: String(s.rate ?? 0),
      dish: null,
      client: s.numberOfUser != null ? String(s.numberOfUser) : "",
      link: s._id, // used as stable key in list
    };
  }

  const mapped = useMemo(() => filtered.map(mapSnack), [filtered]);
  const visible = useMemo(() => mapped.slice(0, displayCount), [mapped, displayCount]);

  /* ---------------- UI states ---------------- */
  if (loading) {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Similar Food
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Finding items you might like
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-48">
          <Loader />
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <FetchStateCard
        variant="error"
        title="We couldn’t load similar food"
        message={
          <>
            Something went wrong while loading recommendations (demo mode).
            <br />
            <span className="font-medium text-red-700">Details:</span> {err}
          </>
        }
        action={{ label: "Retry (mock)", onClick: () => fetchSnacks() }}
        className="py-10"
      />
    );
  }

  if (mapped.length === 0) {
    return (
      <FetchStateCard
        variant="empty"
        title="No similar items found"
        message="We couldn’t find more items in this category."
        className="py-10"
      />
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div>
      <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-10">
        {visible.map((item) => (
          <motion.div
            initial={{ x: "100px", y: "100px", opacity: 0 }}
            whileInView={{ x: "0px", y: "0px", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, type: "spring", delay: 0.2 }}
            key={item.link || item.name}
            className="p-1 w-full"
          >
            <TheCardDemo items={item} />
          </motion.div>
        ))}
      </div>

      {displayCount < mapped.length && (
        <div className="flex justify-center mt-10">
          <Button
            variant="outline"
            className="bg-Fwhite px-[40px] py-[23px] border-Forange hover:border-Fbrown w-[168px] font-semibold text-[18.5px] text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer"
            onClick={() => setDisplayCount((prev) => prev + 3)}
          >
            Show More
          </Button>
        </div>
      )}
    </div>
  );
};

export default MenuProductDetailsDemo;
