"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";

import FoodDetail from "@/components/resPage/FoodDetail";
import ReviewProduct, {
  type Testimonial,
} from "@/components/resPage/ReviewProduct";
import MenuProductDetails from "@/components/resPage/MenuProductDetails";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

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

/* ----- helpers ----- */
const toReview = (c: CommentApiItem): Testimonial => ({
  id: c._id,
  userName: c.user?.name || "Anonymous",
  message: c.content ?? "",
  createdAt: c.createdAt,
});

const Page: React.FC = () => {
  const params = useParams();
  const resName = params?.resName as string | undefined;
  const slug = params?.proName as string | undefined;

  const [snack, setSnack] = useState<Snack | null>(null);
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName || !slug) {
        setErr("Missing restaurant or product in the URL.");
        setSnack(null);
        setReviews([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErr(null);

        // Fetch snack and comments in parallel
        const [snackRes, commentsRes] = await Promise.all([
          axios.get<OneSnackResponse>(
            `/api/restaurant/${encodeURIComponent(
              resName
            )}/${encodeURIComponent(slug)}`,
            { headers: { "Content-Type": "application/json" }, signal }
          ),
          axios.get<CommentsResponse>(
            `/api/restaurant/${encodeURIComponent(
              resName
            )}/${encodeURIComponent(slug)}/comment`,
            { headers: { "Content-Type": "application/json" }, signal }
          ),
        ]);

        setSnack(snackRes.data?.snack ?? null);
        setReviews((commentsRes.data?.comments ?? []).map(toReview));
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to load product.");
        setSnack(null);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    },
    [resName, slug]
  );

  // initial fetch with abort support
  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  /* ---------------- Unified states ---------------- */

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

        {/* keep page skeletons light */}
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
              Something went wrong while loading the product details. Please try
              again.
              <br />
              <span className="font-medium text-red-700">Details:</span>{" "}
              {err ?? "Snack not found."}
            </>
          }
          action={{ label: "Retry", onClick: () => fetchData() }}
          className="py-8"
        />
      </div>
    );
  }

  /* ---------------- Normal render ---------------- */
  const discount = snack.discount ?? 0;

  return (
    <div className="mt-[60px]">
      <FoodDetail
        foodId={snack._id}
        foodName={snack.name}
        restaurantName={resName!}
        description={snack.info}
        price={snack.price}
        discount={discount}
        rating={snack.rate ?? 0}
        reviewCount={snack.numberOfUser ?? 0}
        image={snack.img ?? "/resources/spf4.webp"}
      />

      {/* Reviews — keep the same UX pattern */}
      <ReviewProduct
        items={reviews}
        loading={false}
        error={null}
        onRetry={() => fetchData()}
      />

      <div className="mx-[10%] max-md:mx-0 mt-[60px] mb-[60px]">
        <h1 className="flex justify-center font-semibold text-[30px] text-Fbrown max-md:text-xl">
          Similar Food
        </h1>
        <MenuProductDetails
          resName={resName!}
          currentSnackId={snack._id}
          currentType={snack.type ?? ""}
        />
      </div>
    </div>
  );
};

export default Page;
