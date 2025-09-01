"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";

import FoodDetail from "@/components/resPage/FoodDetail";
import ReviewProduct from "@/components/resPage/ReviewProduct";
import MenuProductDetails from "@/components/resPage/MenuProductDetails";

/* ----- API Types (align with your backend) ----- */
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

type OneSnackResponse = { snack: Snack };

const Page: React.FC = () => {
  const params = useParams();
  const resName = params?.resName as string; // e.g. "ali-sleman"
  const slug = params?.proName as string;       // e.g. "shawrma"

  const [snack, setSnack] = useState<Snack | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchSnack = useCallback(async (signal?: AbortSignal) => {
    if (!resName || !slug) return;
    try {
      setLoading(true);
      setErr(null);

      // GET /api/restaurant/:resName/:snackName   (as in your Postman screenshot)
      const { data } = await axios.get<OneSnackResponse>(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(slug)}`,
        { headers: { "Content-Type": "application/json" }, signal }
      );

      setSnack(data?.snack ?? null);
    } catch (e: unknown) {
      if (axios.isCancel(e)) return;
      setErr((e as Error)?.message || "Failed to load product.");
    } finally {
      setLoading(false);
    }
  }, [resName, slug]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSnack(controller.signal);
    return () => controller.abort();
  }, [fetchSnack]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  if (err || !snack) {
    return (
      <div className="mx-[10%] my-16 text-center">
        <p className="mb-4 text-destructive">{err ?? "Snack not found."}</p>
        <button onClick={() => fetchSnack()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  const discount = snack.discount ?? 0;

  return (
    <div className="mt-[60px]">
      {/* Food Detail — real data */}
      <FoodDetail
        foodId={snack._id}
        foodName={snack.name}
        restaurantName={resName}
        description={snack.info}
        price={snack.price}
        discount={discount}
        rating={snack.rate ?? 0}
        reviewCount={snack.numberOfUser ?? 0}
        image={snack.img ?? "/resources/spf4.webp"}
      />

      {/* Review + Description — pass the same description; wire reviews later if needed */}
      <ReviewProduct
        description={snack.info}
        reviews={[]} // map your comments API here when ready
        startWithDescription={false}
      />

      {/* Similar Food (kept as your component) */}
      <div className="mx-[153px] mt-[60px] mb-[60px]">
        <h1 className="flex justify-center font-semibold text-[30px] text-Fbrown">
          Similar Food
        </h1>
        <MenuProductDetails
          resName={resName}
          currentSnackId={snack._id}
          currentType={snack.type ?? ""}
        />
      </div>
    </div>
  );
};

export default Page;
