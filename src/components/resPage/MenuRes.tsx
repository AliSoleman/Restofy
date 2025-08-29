"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { motion } from "motion/react";
import { useParams } from "next/navigation";

import { Menu, TheCard } from "@/components";
import { MenuTypes } from "@/utils/selectionMenu";
import { Button } from "../ui/button";
import type { SpecialOffersType } from "@/types/restypes";

/* ----------- API types (based on your Postman response) ----------- */
type SnackApiItem = {
  _id: string;
  restaurant: string;
  type?: string;        // e.g., "meet"
  name: string;         // e.g., "Shawarma"
  info?: string;        // description
  img?: string;         // image url
  price: number;        // base price
  discount?: number;    // discount amount (not percent)
  numberOfUser?: number;
  rate?: number;        // 0..5
  isAvailable?: boolean;
  popular?: boolean;
};

type SnacksResponse = {
  snacks: SnackApiItem[];
};

/* ----------- Map API -> SpecialOffersType for <TheCard /> ----------- */
const toCard = (s: SnackApiItem): SpecialOffersType => {
  const hasDiscount = (s.discount ?? 0) > 0;
  const newPrice = hasDiscount ? Math.max(0, s.price - (s.discount ?? 0)) : s.price;

  return {
    // image: s.img || "/resources/spf6.webp",
    image: "https://chefesrecipes.com/images/812/BeefWellington.jpg",
    offer: hasDiscount,
    price: newPrice,
    oldPrice: hasDiscount ? s.price : null,
    description: s.info || "No description",
    buttonText: "Add to cart",
    name: s.name,
    starNum: s.rate != null ? String(s.rate) : "",
    dish: "",
    client: s.numberOfUser != null ? `+${s.numberOfUser}` : "",
    link: "#", // or `/product/${s._id}` if you have a details page
  };
};

/* -------------------------- Component -------------------------- */
const MenuRes: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || ""; // expects app/[resName]/...

  const [cards, setCards] = useState<SpecialOffersType[]>([]);
  const [displayCount, setDisplayCount] = useState(6);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSnacks = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return;
      try {
        setLoading(true);
        setError(null);

        // Your Postman shows: GET /api/restaurant/KFC  -> { snacks: [...] }
        const { data } = await axios.get<SnacksResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.snacks ?? [])
          .filter((s) => s.isAvailable !== false)
          .map(toCard);

        setCards(list);
      } catch (err: unknown) {
        if (axios.isCancel(err)) return;
        setError((err as Error)?.message || "Failed to fetch menu.");
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSnacks(controller.signal);
    return () => controller.abort();
  }, [fetchSnacks]);

  /* ----------------------- UI States ----------------------- */
  if (loading) {
    return (
      <div className="mx-[10%] p-6">
        <div className="flex items-center mb-6">
          <h1 className="font-bold text-gray-800 text-2xl">Menu</h1>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-[10%] mb-16 py-10 w-full text-center">
        <p className="mb-3 text-destructive">{error}</p>
        <button onClick={() => fetchSnacks()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="mx-[10%] mb-16 py-10 w-full text-center">
        <p className="text-muted-foreground text-sm">No snacks for this restaurant yet.</p>
      </div>
    );
  }

  /* ----------------------- Normal Render ----------------------- */
  return (
    <div className="mx-[10%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">Menu</h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          Choose Your Test
        </h2>
      </div>

      <Menu items={MenuTypes} />

      <div className="gap-5 grid grid-cols-3 mt-10">
        {cards.slice(0, displayCount).map((card, index) => (
          <motion.div
            key={index}
            initial={{ x: "100px", y: "100px", opacity: 0 }}
            whileInView={{ x: "0px", y: "0px", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, type: "spring", delay: 0.2 }}
            className="p-1 w-full"
          >
            <Link href={`/demo/product-details`} scroll={false}>
              <TheCard items={card} />
            </Link>
          </motion.div>
        ))}
      </div>

      {displayCount < cards.length && (
        <div className="mt-10">
          <Button
            variant="outline"
            className="bg-Fwhite px-[40px] py-[23px] border-Forange hover:border-Fbrown w-[168px] font-semibold text-[18.5px] text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer"
            onClick={() => setDisplayCount((n) => n + 3)}
          >
            Show More
          </Button>
        </div>
      )}
    </div>
  );
};

export default MenuRes;
