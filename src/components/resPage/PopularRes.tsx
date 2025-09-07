"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { useParams } from "next/navigation";

import { TheCard } from "@/components";
import type { SpecialOffersType } from "@/types/restypes";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

/* -------- API types (matches your Postman) -------- */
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

type SnacksResponse = {
  snacks: SnackApiItem[];
};

/* -------- Mapper to TheCard props -------- */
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
    link: s._id,
    discount: s.discount ?? null,
  };
};

const PopularRes: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [snacks, setSnacks] = useState<SnackApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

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

        setSnacks(data?.snacks ?? []);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to fetch popular meals.");
        setSnacks([]);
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

  /* filter only popular items */
  const cards = useMemo(
    () =>
      (snacks ?? [])
        .filter((s) => s.isAvailable !== false && s.popular === true)
        .map(toCard),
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
              Something went wrong while loading popular meals. Please try again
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
          message="This restaurant doesn’t have popular meals right now. Check back soon!"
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
        {cards.map((card, index) => (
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
    </div>
  );
};

export default PopularRes;
