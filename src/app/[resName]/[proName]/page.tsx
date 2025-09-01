"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";

import FoodDetail from "@/components/resPage/FoodDetail";
import ReviewProduct, { type Testimonial } from "@/components/resPage/ReviewProduct";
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

type CommentApiItem = {
  _id: string;
  content: string;
  createdAt?: string;
  rate?: number;
  user?: { _id: string; name?: string; image?: string };
};
type CommentsResponse = { comments: CommentApiItem[] };

const Page: React.FC = () => {
  const params = useParams();
  const resName = params?.resName as string;
  const slug = params?.proName as string;

  const [snack, setSnack] = useState<Snack | null>(null);
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // map API comment -> UI Review
  const toReview = (c: CommentApiItem): Testimonial => ({
    id: c._id,
    userName: c.user?.name || "Anonymous",
    message: c.content ?? "",
    // rating: c.rate ?? 5,
    // avatar: c.user?.image,
    createdAt: c.createdAt,
  });

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName || !slug) return;
      try {
        setLoading(true);
        setErr(null);

        // Fetch snack and comments in parallel
        const [snackRes, commentsRes] = await Promise.all([
          axios.get<OneSnackResponse>(
            `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(slug)}`,
            { headers: { "Content-Type": "application/json" }, signal }
          ),
          axios.get<CommentsResponse>(
            `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(slug)}/comment`,
            { headers: { "Content-Type": "application/json" }, signal }
          ),
        ]);

        setSnack(snackRes.data?.snack ?? null);
        setReviews((commentsRes.data?.comments ?? []).map(toReview));
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to load product.");
      } finally {
        setLoading(false);
      }
    },
    [resName, slug]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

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
        <button onClick={() => fetchData()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  const discount = snack.discount ?? 0;

  return (
    <div className="mt-[60px]">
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

      {/* Reviews passed in — ReviewProduct will NOT fetch on its own */}
      <ReviewProduct
        items={reviews}
      />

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
