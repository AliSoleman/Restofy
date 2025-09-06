"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import FetchStateCard from "@/components/general/FetchStateCard";
import Loader from "@/components/general/Loader";
import TheCardDemo from "@/components/demo/TheCardDemo"; // important: demo card (localStorage)

import type { SpecialOffersType } from "@/types/restypes";

/* ---------------- Demo cart storage (matches TheCardDemo) ---------------- */
type CartItem = { slug: string; name: string; count: number };

const getCartKey = (email: string, resName: string) => `cart:${email}:${resName}`;
const readCart = (email: string, resName: string): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getCartKey(email, resName));
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
};
const writeCart = (email: string, resName: string, items: CartItem[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getCartKey(email, resName), JSON.stringify(items));
  } catch {
    /* ignore quota in demo */
  }
};

/* ---------------- Demo catalog (enough to render the cart) ---------------- */
type DemoProduct = {
  slug: string;
  name: string;
  restaurant: string;
  img: string;
  price: number;     // unit price
  rate?: number;
  clients?: number;
  discount?: number; // absolute discount per unit (optional)
};

const slugify = (s: string) =>
  (s || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");

// A tiny catalog covering items you've used in other demo components
const DEMO_CATALOG: DemoProduct[] = [
  {
    slug: slugify("Herb Roasted Chicken"),
    name: "Herb Roasted Chicken",
    restaurant: "restofy",
    img: "/resources/spf6.webp",
    price: 18.5,
    discount: 3,
    rate: 4.6,
    clients: 210,
  },
  {
    slug: slugify("Smash Cheddar Burger"),
    name: "Smash Cheddar Burger",
    restaurant: "restofy",
    img: "/resources/spf1.webp",
    price: 12.5,
    rate: 4.6,
    clients: 96,
  },
  {
    slug: slugify("Basque Cheesecake"),
    name: "Basque Cheesecake",
    restaurant: "restofy",
    img: "/resources/spf3.webp",
    price: 7.0,
    discount: 1,
    rate: 4.5,
    clients: 58,
  },
  {
    slug: slugify("Cold Brew Lemonade"),
    name: "Cold Brew Lemonade",
    restaurant: "restofy",
    img: "/resources/spf2.webp",
    price: 4.9,
    rate: 4.3,
    clients: 33,
  },
  {
    slug: slugify("Katsu Curry"),
    name: "Katsu Curry",
    restaurant: "sakura-kitchen",
    img: "/resources/spf4.webp",
    price: 14.9,
    discount: 2,
    rate: 4.7,
    clients: 188,
  },
  {
    slug: slugify("Chicken Karaage Bun"),
    name: "Chicken Karaage Bun",
    restaurant: "sakura-kitchen",
    img: "/resources/spf5.webp",
    price: 9.5,
    rate: 4.6,
    clients: 72,
  },
];

/* ---------------- Helpers ---------------- */
const fmtMoney = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n || 0);

/* ---------------- Component ---------------- */
const CartPageDemo: React.FC = () => {
  const params = useParams();
  // If you visit /demo there is no resName; default to "restofy" so it works
  const resNameFromRoute = (params as { resName?: string })?.resName ?? "restofy";

  const { data: session, status } = useSession();
  const userEmail = (session?.user as { email?: string } | undefined)?.email || "";

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      // simulate latency so the loader shows in demo
      await new Promise((r) => setTimeout(r, 300));
      if (!userEmail) {
        setCart([]);
        return;
      }
      const items = readCart(userEmail, resNameFromRoute);
      setCart(items);
    } catch (e: unknown) {
      setErr((e as Error)?.message || "Failed to load cart (demo).");
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [userEmail, resNameFromRoute]);

  useEffect(() => {
    if (status === "loading") return;
    loadCart();
  }, [status, loadCart]);

  // Resolve cart lines from demo catalog
  const lines = useMemo(() => {
    const catalogIndex = new Map(
      DEMO_CATALOG
        .filter((p) => p.restaurant === resNameFromRoute)
        .map((p) => [p.slug, p])
    );

    return cart
      .map((c) => {
        const p = catalogIndex.get(c.slug);
        if (!p) return null; // unknown item (maybe from a different demo)
        const unitDiscount = p.discount ?? 0;
        const unitPrice = Math.max(0, p.price - unitDiscount);
        const lineTotal = unitPrice * c.count;
        return {
          cart: c,
          product: p,
          unitPrice,
          unitDiscount,
          lineTotal,
        };
      })
      .filter(Boolean) as Array<{
      cart: CartItem;
      product: DemoProduct;
      unitPrice: number;
      unitDiscount: number;
      lineTotal: number;
    }>;
  }, [cart, resNameFromRoute]);

  const grandTotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.lineTotal, 0),
    [lines]
  );

  // Map to TheCard props; show line total as the price on the card
  const mapped: SpecialOffersType[] = useMemo(
    () =>
      lines.map((l) => ({
        image: l.product.img,
        offer: l.unitDiscount > 0 ? true : null,
        price: Number(l.lineTotal.toFixed(2)),
        oldPrice: null,
        description: `Qty: ${l.cart.count}`,
        buttonText: "Remove from Cart",
        name: l.product.name,
        starNum: l.product.rate != null ? String(l.product.rate) : "",
        dish: null,
        client: l.product.clients != null ? `+${l.product.clients}` : "",
        link: l.product.slug, // stable key for rendering
      })),
    [lines]
  );

  const handleRemoved = useCallback(
    (name: string) => {
      // Find the slug by name (unique in this demo catalog per restaurant)
      const p = DEMO_CATALOG.find(
        (x) => x.restaurant === resNameFromRoute && x.name.toLowerCase() === name.toLowerCase()
      );
      if (!p || !userEmail) return;

      const next = readCart(userEmail, resNameFromRoute).filter((c) => c.slug !== p.slug);
      writeCart(userEmail, resNameFromRoute, next);
      setCart(next);
    },
    [resNameFromRoute, userEmail]
  );

  /* ---------------- States ---------------- */

  // Session loading
  if (status === "loading") {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Your Cart
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Checking your session…
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  // Not signed in
  if (!userEmail) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="empty"
          title="Please sign in to view your cart"
          message="Your items are tied to your account (demo uses local storage after sign in)."
          action={{ label: "Sign in", href: "/login" }}
          className="py-12"
        />
      </div>
    );
  }

  // Loading cart
  if (loading) {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Your Cart
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Fetching your items…
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  // Error
  if (err) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="error"
          title="We couldn’t load your cart"
          message={
            <>
              Something went wrong while loading your cart (demo mode).
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Retry", onClick: () => loadCart() }}
          className="py-12"
        />
      </div>
    );
  }

  const hasItems = mapped.length > 0;

  /* ---------------- Normal render ---------------- */
  return (
    <div className="mb-10">
      <div className="flex justify-center items-center mb-8">
        <h1 className="bg-clip-text bg-gradient-to-r from-orange-500 to-red-500 font-bold text-gray-800 text-transparent text-4xl">
          🛒 Your Cart
        </h1>
      </div>

      {hasItems ? (
        <div className="mx-[10%]">
          <div className="gap-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-10">
            {mapped.map((card) => (
              <motion.div
                key={card.link}
                initial={{ x: 100, y: 100, opacity: 0 }}
                whileInView={{ x: 0, y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, type: "spring" }}
                className="p-1 w-full"
              >
                <TheCardDemo
                  items={card}
                  isCartPage
                  onRemoved={(name) => handleRemoved(name)}
                />
              </motion.div>
            ))}
          </div>

          {/* Summary + Checkout */}
          <div className="flex sm:flex-row flex-col justify-between items-center gap-4 mt-10">
            <p className="font-semibold text-Fbrown text-xl">
              Total: <span className="text-Forange">{fmtMoney(grandTotal)}</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="mx-[10%] my-12">
          <FetchStateCard
            variant="empty"
            title="Your cart is empty"
            message="Browse meals and add your favorites."
            action={{
              label: "Browse Meals",
              href: `/demo`,
            }}
            className="py-12"
          />
        </div>
      )}
    </div>
  );
};

export default CartPageDemo;
