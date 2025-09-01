"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";

import {
  AboutMain,
  Hero,
  SpecialOffer,
  MenuRes,
  PopularRes,
  ChefRes,
  TestimonialRes,
} from "@/components";

/* ---------- API types ---------- */
type RestaurantInfoApi = {
  _id: string;
  name: string;
  logo?: string;
  info?: string;
  subtitle?: string;
  title?: string;
  customers?: number;
  meals?: number;
};

type RestaurantInfoResponseA = { restaurant: RestaurantInfoApi };          // actual response in your screenshot
type RestaurantInfoResponseB = { restaurants: RestaurantInfoApi[] };       // previous assumption
type RestaurantInfoResponse = RestaurantInfoResponseA | RestaurantInfoResponseB;

function isA(d: RestaurantInfoResponse): d is RestaurantInfoResponseA {
  return (d as RestaurantInfoResponseA).restaurant !== undefined;
}

function isB(d: RestaurantInfoResponse): d is RestaurantInfoResponseB {
  return Array.isArray((d as RestaurantInfoResponseB).restaurants);
}

const Page: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [data, setData] = useState<RestaurantInfoApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  /* ---- split colored restaurant name ---- */
  const [resNameF, resNameL] = useMemo(() => {
    const name = data?.name?.trim() || "";
    if (!name) return ["", ""];
    const byDash = name.split("-").filter(Boolean);
    if (byDash.length >= 2)
      return [capitalize(byDash[0]), capitalize(byDash.slice(1).join(" "))];
    const bySpace = name.split(" ").filter(Boolean);
    if (bySpace.length >= 2)
      return [capitalize(bySpace[0]), capitalize(bySpace.slice(1).join(" "))];
    const mid = Math.ceil(name.length / 2);
    return [capitalize(name.slice(0, mid)), name.slice(mid)];
  }, [data?.name]);

  const fetchInfo = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return;
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.get<RestaurantInfoResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/getRestaurantInfo`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        // Handle both shapes safely
        const info = isA(data)
          ? data.restaurant
          : isB(data)
          ? data.restaurants?.[0] ?? null
          : null;

        setData(info);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to load restaurant info.");
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchInfo(controller.signal);
    return () => controller.abort();
  }, [fetchInfo]);

  // keep hash-scroll behavior
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, []);

  /* ---------------- UI states ---------------- */
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="mx-[10%] my-16 text-center">
        <p className="mb-4 text-destructive">
          {err ?? "Restaurant not found."}
        </p>
        <button onClick={() => fetchInfo()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div>
      <div id="heroRes">
        <Hero
          pic={data.logo || "/resources/resMain1.webp"}
          mainText="Welcome to "
          resNameF={resNameF}
          resNameL={resNameL}
          seconderyText={
            data.title ||
            "where we help you turn your vision of your restaurant into a premium reality!"
          }
          lastText={
            data.subtitle ||
            'Join us to explore innovative solutions that will ensure your success in "the culinary world."'
          }
          buttonText="Order Now"
          link="/check-out"
        />
      </div>

      <div id="aboutRes">
        <AboutMain
          name={capitalize(data.name)}
          description={
            data.info ||
            "We are a restaurant specializing in serving delicious dishes that combine authentic flavors and high quality."
          }
          customers={data.customers ?? 0}
          meals={data.meals ?? 0}
        />
      </div>

      <div id="Menu">
        <SpecialOffer />
      </div>

      <MenuRes />
      <PopularRes />

      <div id="Chefs">
        <ChefRes />
      </div>

      <div id="testimonialsRes">
        <TestimonialRes />
      </div>
    </div>
  );
};

export default Page;

/* --------- helpers --------- */
function capitalize(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
