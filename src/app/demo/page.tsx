"use client";

import React, { useEffect, useMemo, useState } from "react";

import { AboutMain, Hero } from "@/components";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

// DEMO components (all mock, no API)
import SpecialOfferDemo from "@/components/demo/SpecialOfferDemo";
import MenuResDemo from "@/components/demo/MenuResDemo";
import PopularResDemo from "@/components/demo/PopularResDemo";
import ChefResDemo from "@/components/demo/ChefResDemo";
import TestimonialResDemo from "@/components/demo/TestimonialResDemo";

/* ---------- Types ---------- */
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

/* ---------- Mock Data ---------- */
const normalizeSlug = (s: string) =>
  (s || "").toLowerCase().trim().replace(/\s+/g, "-");

const MOCK_RESTAURANTS: Record<string, RestaurantInfoApi> = {
  [normalizeSlug("restofy")]: {
    _id: "demo-1",
    name: "Restofy",
    logo: "/resources/resMain1.webp",
    title:
      "where we help you turn your vision of your restaurant into a premium reality!",
    subtitle:
      'Join us to explore innovative solutions that will ensure your success in "the culinary world."',
    info:
      "We are a restaurant specializing in serving delicious dishes that combine authentic flavors and high quality. Since 2024 we use fresh local ingredients to prepare a varied menu that caters to all tastes.",
    customers: 14250,
    meals: 22350,
  },
  [normalizeSlug("sakura-kitchen")]: {
    _id: "demo-2",
    name: "Sakura Kitchen",
    logo: "/resources/resMain2.webp",
    title: "Modern Japanese comfort food with a creative twist.",
    subtitle: "Seasonal menus, sustainable sourcing, unforgettable service.",
    info:
      "Hand-rolled sushi, charcoal yakitori, and slow-cooked broths. We source locally and celebrate seasonality.",
    customers: 8650,
    meals: 15420,
  },
};

/* ---------- Little helpers ---------- */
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

/* ---------- Demo fetch (no API) ---------- */
async function demoFetchRestaurantInfo(
  key: string
): Promise<RestaurantInfoApi | null> {
  await new Promise((r) => setTimeout(r, 600)); // simulate latency
  const k = normalizeSlug(key);
  return MOCK_RESTAURANTS[k] || Object.values(MOCK_RESTAURANTS)[0] || null;
}

/* ---------- Component ---------- */
const Page: React.FC = () => {
  // single, fixed demo “slug”; change to "sakura-kitchen" if you want the other one
  const DEMO_RESTAURANT_SLUG = "restofy";

  const [data, setData] = useState<RestaurantInfoApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [resNameF, resNameL] = useMemo(
    () => splitFancy(data?.name),
    [data?.name]
  );

  const loadMock = async () => {
    try {
      setLoading(true);
      setErr(null);
      const info = await demoFetchRestaurantInfo(DEMO_RESTAURANT_SLUG);
      if (!info) {
        setErr("Restaurant not found.");
        setData(null);
      } else {
        setData(info);
      }
    } catch (e) {
      setErr((e as Error)?.message || "Failed to load restaurant info.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMock();
  }, []);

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
  if (loading) {
    return (
      <div>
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

        <section id="Menu" className="px-[10%] py-10">
          <div className="bg-FlightGray rounded-lg w-full h-40 animate-pulse" />
        </section>
      </div>
    );
  }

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
              We couldn’t fetch the restaurant details right now (demo mode).
              <br />
              <span className="font-medium text-red-700">Details:</span>{" "}
              {err ?? "Unknown error"}
            </>
          }
          action={{ label: "Retry (use mock)", onClick: loadMock }}
          className="py-6"
        />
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

      {/* demo-only sections */}
      <div id="Menu">
        <SpecialOfferDemo />
      </div>

      <MenuResDemo />
      <PopularResDemo />

      <div id="Chefs">
        <ChefResDemo />
      </div>

      <div id="testimonialsRes">
        <TestimonialResDemo />
      </div>
    </div>
  );
};

export default Page;
