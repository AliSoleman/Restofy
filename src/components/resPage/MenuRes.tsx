"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { useParams } from "next/navigation";

import { Menu, TheCard } from "@/components";
import { MenuTypes } from "@/utils/selectionMenu";
import { Button } from "../ui/button";
import type { SpecialOffersType } from "@/types/restypes";

/* ----------- API types (matches your Postman) ----------- */
type SnackApiItem = {
  _id: string;
  restaurant: string;
  type?: string;          // e.g., "largeMeals", "fastFood", ...
  name: string;
  info?: string;
  img?: string;
  price: number;
  discount?: number;      // absolute discount amount
  numberOfUser?: number;
  rate?: number;          // 0..5
  isAvailable?: boolean;
  popular?: boolean;
};

type SnacksResponse = { snacks: SnackApiItem[] };

/* ----------- Helpers ----------- */
const norm = (s?: string) =>
  (s ?? "").toLowerCase().replace(/\s+/g, "").replace(/[-_]/g, "");

/** Map menu label → API `type` */
const labelToType: Record<string, string> = {
  All: "__all__",
  "Large meals": "largemeals",
  "Fast food": "fastfood",
  Sweets: "sweets",
  Drinks: "drinks",
};

/** API → TheCard props */
const toCard = (s: SnackApiItem): SpecialOffersType => {
  const hasDiscount = (s.discount ?? 0) > 0;
  const newPrice = hasDiscount ? Math.max(0, s.price - (s.discount ?? 0)) : s.price;

  return {
    image: s.img || "/resources/spf6.webp",
    offer: hasDiscount,
    price: newPrice,
    oldPrice: hasDiscount ? s.price : null,
    description: s.info || "No description",
    buttonText: "Add to cart",
    name: s.name,
    starNum: s.rate != null ? String(s.rate) : "",
    dish: "",
    client: s.numberOfUser != null ? `+${s.numberOfUser}` : "",
    link: s._id, // or `/product/${s._id}` if you have a details page
  };
};

/* -------------------------- Component -------------------------- */
const MenuRes: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || ""; // expects app/[resName]/...

  const [snacks, setSnacks] = useState<SnackApiItem[]>([]);
  const [displayCount, setDisplayCount] = useState(6);
  const [selectedLabel, setSelectedLabel] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* -------- fetch all snacks for this restaurant -------- */
  const fetchSnacks = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return;
      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<SnacksResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.snacks ?? []).filter((s) => s.isAvailable !== false);
        setSnacks(list);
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

  /* -------- filter logic by `type` (from Menu selection) -------- */
  const selectedKey = labelToType[selectedLabel] ?? "__all__";

  const filtered = useMemo(() => {
    if (selectedKey === "__all__") return snacks;
    return snacks.filter((s) => norm(s.type) === selectedKey);
  }, [snacks, selectedKey]);

  // Map to cards AFTER filtering
  const cards = useMemo(() => filtered.map(toCard), [filtered]);

  const handleSelect = (label: string) => {
    setSelectedLabel(label);
    setDisplayCount(6); // reset pagination when filter changes
  };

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
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">Menu</h1>
        <h2 className="mt-5 mb-6 font-semibold text-Fbrown text-3xl text-center">
          Choose Your Test
        </h2>
        <Menu items={MenuTypes} selected={selectedLabel} onSelect={handleSelect} />
        <p className="mt-8 text-muted-foreground text-sm">No snacks match this category.</p>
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

      {/* If your <Menu /> already manages state internally, remove selected/onSelect */}
      <Menu items={MenuTypes} selected={selectedLabel} onSelect={handleSelect} />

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
            <TheCard items={card} />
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
