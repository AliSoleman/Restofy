"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import FoodDetailDemo from "@/components/demo/FoodDetailDemo";
import ReviewProductDemo, { type Testimonial } from "@/components/demo/ReviewProductDemo";
import MenuProductDetailsDemo from "@/components/demo/MenuProductDetailsDemo";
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
  discount?: number;
  rate?: number;
  numberOfUser?: number;
  isAvailable?: boolean;
  popular?: boolean;
  specialOrder?: boolean;
};

/* ----- Helpers ----- */
const slugify = (s: string) =>
  (s || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");

/* ----- Mock Data ----- */
const MOCK_SNACKS: Snack[] = [
  {
    _id: "snk-001",
    restaurant: "restofy",
    type: "pizza",
    name: "Truffle Mushroom Pizza",
    info:
      "Hand-stretched dough, creamy mascarpone, wild mushrooms, truffle oil, and shaved parmesan.",
    img: "/resources/spf4.webp",
    price: 16.9,
    discount: 3, // absolute discount for FoodDetailDemo
    rate: 4.7,
    numberOfUser: 128,
    isAvailable: true,
    popular: true,
  },
  {
    _id: "snk-002",
    restaurant: "restofy",
    type: "burger",
    name: "Smash Cheddar Burger",
    info: "Dry-aged smash patty, sharp cheddar, pickles, secret sauce, potato bun.",
    img: "/resources/spf1.webp",
    price: 12.5,
    rate: 4.6,
    numberOfUser: 96,
    isAvailable: true,
    popular: true,
  },
  {
    _id: "snk-003",
    restaurant: "sakura-kitchen",
    type: "ramen",
    name: "Tonkotsu Ramen",
    info: "Rich pork broth, chashu, ajitama egg, kikurage, scallions, sesame.",
    img: "/resources/spf2.webp",
    price: 14.0,
    discount: 2,
    rate: 4.8,
    numberOfUser: 244,
    isAvailable: true,
  },
];

const MOCK_REVIEWS: Record<string, Testimonial[]> = {
  "snk-001": [
    {
      id: "r-1",
      userName: "Maya",
      message: "Crispy base, deep truffle aroma. Totally worth it.",
      createdAt: "2025-08-02T10:22:00.000Z",
    },
    {
      id: "r-2",
      userName: "Jonas",
      message: "Parmesan + mushrooms combo slapped. 9/10.",
      createdAt: "2025-08-10T18:12:00.000Z",
    },
  ],
  "snk-002": [
    {
      id: "r-3",
      userName: "Aisha",
      message: "Juicy smash and the bun is perfect.",
      createdAt: "2025-07-29T12:05:00.000Z",
    },
  ],
  "snk-003": [
    {
      id: "r-4",
      userName: "Kenji",
      message: "Broth depth is incredible—umami bomb.",
      createdAt: "2025-07-15T07:41:00.000Z",
    },
  ],
};

/* ----- Demo fetchers (simulate latency) ----- */
async function demoFetchSnack(
  resNameOrEmpty: string | undefined,
  slugOrEmpty: string | undefined
): Promise<Snack | null> {
  await new Promise((r) => setTimeout(r, 500)); // simulate network delay

  // If /demo (no params), pick the first mock as default
  if (!resNameOrEmpty || !slugOrEmpty) {
    return MOCK_SNACKS[0] ?? null;
  }

  const byRes = MOCK_SNACKS.filter(
    (s) => slugify(s.restaurant) === slugify(resNameOrEmpty)
  );
  const bySlug = byRes.find((s) => slugify(s.name) === slugify(slugOrEmpty));
  return bySlug || byRes.find((s) => s._id === slugOrEmpty) || byRes[0] || null;
}

async function demoFetchReviews(snackId: string): Promise<Testimonial[]> {
  await new Promise((r) => setTimeout(r, 250));
  return MOCK_REVIEWS[snackId] ?? [];
}

const Page: React.FC = () => {
  // This page works for:
  //   /[resName]/[proName]  -> uses those params
  //   /demo                 -> falls back to defaults above
  const params = useParams();
  const resNameParam = (params?.resName as string) || undefined;
  const slugParam = (params?.proName as string) || undefined;

  const [snack, setSnack] = useState<Snack | null>(null);
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);

      const snk = await demoFetchSnack(resNameParam, slugParam);
      if (!snk) {
        setErr("Snack not found.");
        setSnack(null);
        setReviews([]);
      } else {
        setSnack(snk);
        const list = await demoFetchReviews(snk._id);
        setReviews(list);
      }
    } catch (e: unknown) {
      setErr((e as Error)?.message || "Failed to load product (demo).");
      setSnack(null);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [resNameParam, slugParam]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
                Loading product…
              </h1>
              <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
                Fetching details and reviews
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

  if (err || !snack) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="error"
          title="We couldn’t load this product"
          message={
            <>
              Something went wrong while loading the product details (demo mode).
              <br />
              <span className="font-medium text-red-700">Details:</span>{" "}
              {err ?? "Snack not found."}
            </>
          }
          action={{ label: "Retry (mock)", onClick: () => fetchData() }}
          className="py-8"
        />
      </div>
    );
  }

  /* ---------------- Normal render ---------------- */
  const discount = snack.discount ?? 0;
  const effectiveResName = snack.restaurant; // ensures demo works at /demo

  return (
    <div className="mt-[60px]">
      <FoodDetailDemo
        foodId={snack._id}
        foodName={snack.name}
        restaurantName={effectiveResName}
        description={snack.info}
        price={snack.price}
        discount={discount}
        rating={snack.rate ?? 0}
        reviewCount={snack.numberOfUser ?? 0}
        image={snack.img ?? "/resources/spf4.webp"}
      />

      {/* Reviews — demo component expects data via props */}
      <ReviewProductDemo
        items={reviews}
        loading={false}
        error={null}
        onRetry={() => fetchData()}
        // these are optional, only used for posting to API in non-demo mode
        resName={effectiveResName}
        snackSlug={slugify(snack.name)}
      />

      <div className="mx-[10%] mt-[60px] mb-[60px]">
        <h1 className="flex justify-center font-semibold text-[30px] text-Fbrown">
          Similar Food
        </h1>
        <MenuProductDetailsDemo
          resName={effectiveResName}
          currentSnackId={snack._id}
          currentType={snack.type ?? ""}
        />
      </div>
    </div>
  );
};

export default Page;
