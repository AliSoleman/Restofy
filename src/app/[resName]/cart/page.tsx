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

type CartItemApi = {
  snack: string;     // snack name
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
      if (!resName || !userEmail) return;
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.post<GetFromCartResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/GetFromCart`,
          { email: userEmail },
          { headers: { "Content-Type": "application/json" }, signal }
        );
        console.log("CARTTTT",data);
        setItems(Array.isArray(data?.items) ? data.items : []);
        setTotalPrice(data?.totalPrice ?? 0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        if (axios.isCancel(e)) return;
        setErr(e?.response?.data?.message || e?.message || "Failed to load cart.");
      } finally {
        setLoading(false);
      }
    },
    [resName, userEmail]
  );

  useEffect(() => {
    // wait for session to resolve first
    if (status === "loading") return;
    if (!userEmail) {
      setLoading(false);
      return;
    }
    const c = new AbortController();
    fetchCart(c.signal);
    return () => c.abort();
  }, [fetchCart, status, userEmail]);

  // Map API item -> SpecialOffersType the card needs
  const mapped: SpecialOffersType[] = useMemo(
    () =>
      items.map<SpecialOffersType>((it) => ({
        image: it.img || "/resources/spf4.webp",     // placeholder (replace if you have images)
        offer: it.discount ? true : null,
        price: it.PriceItem,               // show line total on the card
        oldPrice: null,
        description: `Qty: ${it.count}`,
        buttonText: "Remove",
        name: it.snack,
        starNum: it.rate != null ? String(it.rate) : "",
        dish: null,
        client: String(it.clients),
        link: null,
      })),
    [items]
  );

  // Session loading UI
  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  // Not signed in
  if (!userEmail) {
    return (
      <div className="flex flex-col justify-center items-center gap-4 h-[70vh]">
        <h3 className="text-FdarkGray text-lg">
          Please sign in to view your cart.
        </h3>
        <Link
          href="/login"
          className="bg-Forange px-6 py-3 rounded-md text-white text-lg"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  if (err) {
    return (
      <div className="mx-[10%] my-10 text-center">
        <p className="mb-3 text-destructive">{err}</p>
        <Button variant="outline" onClick={() => fetchCart()}>
          Retry
        </Button>
      </div>
    );
  }

  const hasItems = mapped.length > 0;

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
                <TheCard items={card} isCartPage />
              </motion.div>
            ))}
          </div>

          {/* Summary + Checkout */}
          <div className="flex justify-between items-center mt-10">
            <p className="font-semibold text-Fbrown text-xl">
              Total: <span className="text-Forange">${totalPrice}</span>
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
        <div className="flex flex-col justify-center items-center h-[70vh]">
          <h3 className="mb-6 text-FdarkGray text-lg">
            Your cart is empty.
          </h3>
          <Link
            className="bg-Forange py-3 rounded-md w-[254px] text-white text-lg text-center"
            href={`/${encodeURIComponent(resName)}`}
          >
            Browse Meal
          </Link>
        </div>
      )}
    </div>
  );
};

export default CartPage;
