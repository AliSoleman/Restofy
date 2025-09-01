"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { TheCard } from "@/components";
import { SpecialOffersType } from "@/types/restypes";

/* ----- API Types (backend) ----- */
type Snack = {
  _id: string;
  restaurant: string;
  type?: string;
  name: string;
  info?: string;
  img?: string;
  price: number;
  discount?: number;       // percent 0..100 (assumed)
  rate?: number;           // 0..5
  numberOfUser?: number;
  isAvailable?: boolean;
  popular?: boolean;
  specialOrder?: boolean;
};

type SnacksResponse = {
  message?: string;
  snacks: Snack[];
};

type Props = {
  resName: string;        // e.g. "kfc"
  currentSnackId: string; // exclude this one
  currentType: string;    // show only same type
};

const PAGE_SIZE = 6;

const MenuProductDetails: React.FC<Props> = ({
  resName,
  currentSnackId,
  currentType,
}) => {
  const [all, setAll] = useState<Snack[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  const fetchSnacks = useCallback(async (signal?: AbortSignal) => {
    if (!resName) return;
    try {
      setLoading(true);
      setErr(null);
      const { data } = await axios.get<SnacksResponse>(
        `/api/restaurant/${encodeURIComponent(resName)}`,
        { headers: { "Content-Type": "application/json" }, signal }
      );
      setAll(Array.isArray(data?.snacks) ? data.snacks : []);
    } catch (e: unknown) {
      if (axios.isCancel(e)) return;
      setErr((e as Error)?.message || "Failed to load similar food.");
    } finally {
      setLoading(false);
    }
  }, [resName]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSnacks(controller.signal);
    return () => controller.abort();
  }, [fetchSnacks]);

  // Filter by same type & exclude the current snack
  const filtered = useMemo(
    () =>
      all
        .filter((s) => (s.type ?? "") === (currentType ?? ""))
        .filter((s) => s._id !== currentSnackId),
    [all, currentType, currentSnackId]
  );

  // Map Snack -> SpecialOffersType (what <TheCard /> expects)
  const mapped: SpecialOffersType[] = useMemo(() => {
    return filtered.map((s) => {
      const pct = typeof s.discount === "number" ? s.discount : 0;
      const hasPct = pct > 0 && pct < 100;
      const oldPrice = hasPct
        ? Number((s.price / (1 - pct / 100)).toFixed(2))
        : null;

      const item: SpecialOffersType = {
        image: s.img || "/resources/spf4.webp",
        offer: (s.popular || s.specialOrder || hasPct) ? true : null,
        price: s.price ?? null,
        oldPrice,
        description: s.info || "",
        buttonText: "Order Now",
        name: s.name,
        starNum: String(s.rate ?? 0),
        dish: null, // not in API
        client: String(s.numberOfUser ?? 0),
        link: null, // TheCard builds its own link with slug/resName
      };
      return item;
    });
  }, [filtered]);

  const visible = useMemo(
    () => mapped.slice(0, displayCount),
    [mapped, displayCount]
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[200px]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-10 h-10 animate-spin" />
      </div>
    );
  }

  if (err) {
    return (
      <div className="text-destructive text-center">
        {err}{" "}
        <button className="underline" onClick={() => fetchSnacks()}>
          Retry
        </button>
      </div>
    );
  }

  if (mapped.length === 0) {
    return (
      <p className="mt-6 text-muted-foreground text-center">
        No similar items found for this category.
      </p>
    );
  }

  return (
    <div>
      <div className="gap-5 grid grid-cols-3 mt-10">
        {visible.map((item, index) => (
          <motion.div
            initial={{ x: "100px", y: "100px", opacity: 0 }}
            whileInView={{ x: "0px", y: "0px", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, type: "spring", delay: 0.2 }}
            key={index}
            className="p-1 w-[100%]"
          >
            <TheCard items={item} />
          </motion.div>
        ))}
      </div>

      {displayCount < mapped.length && (
        <div className="mt-10">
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

export default MenuProductDetails;
