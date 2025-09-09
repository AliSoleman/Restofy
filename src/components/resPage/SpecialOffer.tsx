"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { useParams } from "next/navigation";

import { Menu, TheCard } from "@/components";
import { MenuTypes } from "@/utils/selectionMenu";
import { Button } from "../ui/button";
import type { SpecialOffersType } from "@/types/restypes";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

/* ---------- API types ---------- */
type SnackApiItem = {
  _id: string;
  restaurant: string;
  type?: string;             // e.g. "largeMeals", "fastFood", "sweets", "drinks"
  name: string;
  info?: string;
  img?: string;
  price: number;
  discount?: number;         // absolute amount discounted
  numberOfUser?: number;
  rate?: number;
  isAvailable?: boolean;
  popular?: boolean;
  specialOrder?: boolean | string;  // correct casing
  specialorder?: boolean | string;  // tolerate alt casing
};

type SnacksResponse = { snacks: SnackApiItem[] };

/* ---------- Helpers ---------- */
const norm = (s?: string) =>
  (s ?? "").toLowerCase().replace(/\s+/g, "").replace(/[-_]/g, "");

const labelToType: Record<string, string> = {
  All: "__all__",
  "Large meals": "largemeals",
  "Fast food": "fastfood",
  Sweets: "sweets",
  Drinks: "drinks",
};

const isTruthy = (v: unknown) =>
  v === true || v === "true" || v === 1 || v === "1";

const isSpecialOffer = (s: SnackApiItem) =>
  isTruthy(s.specialOrder) || isTruthy(s.specialorder) || (s.discount ?? 0) > 0;

/** API → TheCard props */
const toCard = (s: SnackApiItem): SpecialOffersType => {
  const hasDiscount = (s.discount ?? 0) > 0;
  const offer = isSpecialOffer(s);
  const newPrice = hasDiscount ? Math.max(0, s.price - (s.discount ?? 0)) : s.price;

  return {
    image: s.img || "/resources/spf6.webp",
    offer,
    price: newPrice,
    oldPrice: hasDiscount ? s.price : null,
    description: s.info || "No description",
    buttonText: "Add to cart",
    name: s.name,
    starNum: s.rate != null ? String(s.rate) : "",
    dish: "",
    client: s.numberOfUser != null ? `+${s.numberOfUser}` : "",
    link: s._id,
    discount: s.discount ?? null,
  };
};

/* ---------------- Component ---------------- */
const SpecialOffer: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [snacks, setSnacks] = useState<SnackApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [selectedLabel, setSelectedLabel] = useState<string>("All");
  const [displayCount, setDisplayCount] = useState<number>(6);

  const fetchSnacks = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) {
        setErr("Missing restaurant name in the URL.");
        setSnacks([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.get<SnacksResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        setSnacks((data?.snacks ?? []).filter((s) => s.isAvailable !== false));
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to fetch special offers.");
        setSnacks([]);
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );
  console.log("snacks" , snacks)

  useEffect(() => {
    const controller = new AbortController();
    fetchSnacks(controller.signal);
    return () => controller.abort();
  }, [fetchSnacks]);

  /* ---- filter by menu type first ---- */
  const selectedKey = labelToType[selectedLabel] ?? "__all__";
  const filteredByType = useMemo(() => {
    if (selectedKey === "__all__") return snacks;
    return snacks.filter((s) => norm(s.type) === selectedKey);
  }, [snacks, selectedKey]);

  /* ---- then keep only special offers ---- */
  const specialOnly = useMemo(
    () => filteredByType.filter(isSpecialOffer),
    [filteredByType]
  );

  /* ---- map to card data ---- */
  const cards = useMemo(() => specialOnly.map(toCard), [specialOnly]);

console.log("card" , cards)

  const handleSelect = (label: string) => {
    setSelectedLabel(label);
    setDisplayCount(6); // reset when changing category
  };

  /* ---------------- UI states ---------------- */
  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Special Offer
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
              Enjoy our offers flavors at special prices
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
              Special Offer
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
              Enjoy our offers flavors at special prices
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="error"
          title="We couldn’t load special offers"
          message={
            <>
              Something went wrong while loading special offers. Please try again
              in a moment.
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Try again", onClick: () => fetchSnacks() }}
          className="py-16"
        />
      </>
    );
  }

  if (cards.length === 0) {
    return (
      <>
        <div className="flex justify-center items-center mb-4">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Special Offer
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
              Enjoy our offers flavors at special prices
            </h2>
          </div>
        </div>

        <div className="mx-[10%]">
          <Menu items={MenuTypes} selected={selectedLabel} onSelect={handleSelect} />
          <FetchStateCard
            variant="empty"
            title="No special offers right now"
            message="Try another category or check back later!"
            className="mt-6 py-12"
          />
        </div>
      </>
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div className="mx-[10%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Special Offer
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
          Enjoy our offers flavors at special prices
        </h2>
      </div>

      <Menu items={MenuTypes} selected={selectedLabel} onSelect={handleSelect} />

      <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-10">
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
        <div className="flex justify-center mt-10">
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

export default SpecialOffer;
