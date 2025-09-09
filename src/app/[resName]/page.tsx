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
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";
import SplashScreen from "@/components/general/SplashScreen";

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

type RestaurantInfoResponseA = { restaurant: RestaurantInfoApi };
type RestaurantInfoResponseB = { restaurants: RestaurantInfoApi[] };
type RestaurantInfoResponse = RestaurantInfoResponseA | RestaurantInfoResponseB;

function isA(d: RestaurantInfoResponse): d is RestaurantInfoResponseA {
  return (d as RestaurantInfoResponseA).restaurant !== undefined;
}
function isB(d: RestaurantInfoResponse): d is RestaurantInfoResponseB {
  return Array.isArray((d as RestaurantInfoResponseB).restaurants);
}

/* --------- helpers --------- */
function capitalize(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
function splitFancy(nameRaw?: string): [string, string] {
  const name = (nameRaw || "").trim();
  if (!name) return ["", ""];
  const byDash = name.split("-").filter(Boolean);
  if (byDash.length >= 2)
    return [capitalize(byDash[0]), capitalize(byDash.slice(1).join(" "))];
  const bySpace = name.split(" ").filter(Boolean);
  if (bySpace.length >= 2)
    return [capitalize(bySpace[0]), capitalize(bySpace.slice(1).join(" "))];
  const mid = Math.ceil(name.length / 2);
  return [capitalize(name.slice(0, mid)), name.slice(mid)];
}

const Page: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [data, setData] = useState<RestaurantInfoApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);

  const [resNameF, resNameL] = useMemo(
    () => splitFancy(data?.name),
    [data?.name]
  );

  const fetchInfo = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) {
        setErr("Missing restaurant name in the URL.");
        setData(null);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.get<RestaurantInfoResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/getRestaurantInfo`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const info = isA(data)
          ? data.restaurant
          : isB(data)
          ? data.restaurants?.[0] ?? null
          : null;

        if (!info) {
          setErr("Restaurant not found.");
          setData(null);
        } else {
          setData(info);
        }
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to load restaurant info.");
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );

  // initial fetch with abort support
  useEffect(() => {
    const controller = new AbortController();
    fetchInfo(controller.signal);
    return () => controller.abort();
  }, [fetchInfo]);

  // keep hash-scroll behavior (same as Home)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, []);

  /* ---------------- UI states ---------------- */

  // Global loading: show hero header skeleton + centered loader so layout doesn't jump
  if (loading) {
    return (
      <div>
        {showSplash && (
          <SplashScreen 
            onComplete={() => setShowSplash(false)} 
            restaurantName={data?.name || resName}
          />
        )}
        
        <div id="heroRes" className="mb-6">
          <div className="relative bg-FlightGray w-full h-[250px] animate-pulse" />
        </div>

        <section id="aboutRes" className="px-[10%]">
          <div className="flex justify-center items-center mb-0">
            <div>
              <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
                About
              </h1>
              <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
                Our story experience and innovation in the food industry
              </h2>
            </div>
          </div>
          <div className="flex justify-center items-center h-64">
            <Loader />
          </div>
        </section>

        {/* keep page skeletons light */}
        <section id="Menu" className="px-[10%] py-10">
          <div className="bg-FlightGray rounded-lg w-full h-40 animate-pulse" />
        </section>
      </div>
    );
  }

  // Error: mimic Home's FetchStateCard pattern with a Retry
  if (err || !data) {
    return (
      <div className="mx-[10%] my-12">
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Restaurant
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              We’re having trouble loading this page
            </h2>
          </div>
        </div>

        <FetchStateCard
          variant="error"
          title="Failed to load restaurant info"
          message={
            <>
              We couldn’t fetch the restaurant details right now. Please try
              again in a moment.
              <br />
              <span className="font-medium text-red-700">Details:</span>{" "}
              {err ?? "Unknown error"}
            </>
          }
          action={{ label: "Retry", onClick: () => fetchInfo() }}
          className="py-6"
        />
      </div>
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div>
      {showSplash && (
        <SplashScreen 
          onComplete={() => setShowSplash(false)} 
          restaurantName={data?.name}
        />
      )}
      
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

      <div className="max-md:mt-[300px]" id="Menu">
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
