"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { TheCard } from "@/components";
import type { SpecialOffersType } from "@/types/restypes";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

type CartItemApi = {
  snack: string;     // snack name (display name)
  price: number;     // unit price
  discount: number;  // percent or absolute
  count: number;     // quantity
  PriceItem: number; // line total
  clients: number;
  img: string;
  rate: number;
};

type GetFromCartResponse = {
  message: string;
  items: CartItemApi[];
  totalPrice: number;
};

const fmtMoney = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n || 0);

const CartPage: React.FC = () => {
  const { resName } = useParams() as { resName: string };
  const { data: session, status } = useSession();
  const userEmail =
    (session?.user as { email?: string } | undefined)?.email || "";

  const [items, setItems] = useState<CartItemApi[]>([]);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchCart = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName || !userEmail) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.post<GetFromCartResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/GetFromCart`,
          { email: userEmail },
          { headers: { "Content-Type": "application/json" }, signal }
        );

        setItems(Array.isArray(data?.items) ? data.items : []);
        setTotalPrice(data?.totalPrice ?? 0);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyErr = e as any;
        setErr(
          anyErr?.response?.data?.message ||
            anyErr?.message ||
            "Failed to load cart."
        );
      } finally {
        setLoading(false);
      }
    },
    [resName, userEmail]
  );

  // Optimistic remove + sync
  const handleRemoved = useCallback(
    (name: string) => {
      // 1) Optimistically remove the item from UI
      setItems((prev) =>
        prev.filter((it) => it.snack.toLowerCase() !== name.toLowerCase())
      );
      // 2) Refetch to sync totals and server truth
      fetchCart();
    },
    [fetchCart]
  );

  useEffect(() => {
    if (status === "loading") return;
    const controller = new AbortController();
    fetchCart(controller.signal);
    return () => controller.abort();
  }, [fetchCart, status]);

  // Map API item -> SpecialOffersType the card needs
  const mapped: SpecialOffersType[] = useMemo(
    () =>
      items.map<SpecialOffersType>((it) => ({
        image: it.img || "/resources/spf4.webp",
        offer: it.discount ? true : null,
        price: it.PriceItem, // show line total on the card
        oldPrice: null,
        description: `Qty: ${it.count}`,
        buttonText: "Remove",
        name: it.snack,
        starNum: it.rate != null ? String(it.rate) : "",
        dish: null,
        client: String(it.clients ?? 0),
        link: null,
      })),
    [items]
  );

  /* ---------------- Unified states ---------------- */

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
          message="Your items are tied to your account."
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
              Something went wrong while loading your cart. Please try again.
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Retry", onClick: () => fetchCart() }}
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
            {mapped.map((card, index) => (
              <motion.div
                initial={{ x: 100, y: 100, opacity: 0 }}
                whileInView={{ x: 0, y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, type: "spring" }}
                key={`${card.name}-${index}`}
                className="p-1 w-full"
              >
                <TheCard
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
              Total:{" "}
              <span className="text-Forange">{fmtMoney(totalPrice)}</span>
            </p>

            <Button
              variant="none"
              className="bg-Forange px-[40px] py-[23px] w-[168px] font-semibold text-[18.5px] text-Fwhite hover:text-Fbrown hover:scale-105 transition-all duration-500 ease-in-out cursor-pointer"
            >
              <Link href={`/${encodeURIComponent(resName)}/checkout`}>
                CheckOut
              </Link>
            </Button>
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
              href: `/${encodeURIComponent(resName)}`,
            }}
            className="py-12"
          />
        </div>
      )}
    </div>
  );
};

export default CartPage;
