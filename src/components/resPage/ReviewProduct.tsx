"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import { Button } from "../ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import Image, { StaticImageData } from "next/image";
import { Star } from "lucide-react";

/** UI type used by this component */
export type Review = {
  id: string;
  userName: string;
  message: string;
  rating?: number; // 1..5
  avatar?: string | StaticImageData;
  createdAt?: string;
};

export type ReviewProductProps = {
  description?: string;
  /** If provided, we’ll use these reviews instead of fetching */
  reviews?: Review[];
  /** Optional: handle posting a new review (text only for now) */
  // eslint-disable-next-line no-unused-vars
  onSubmitReview?: (text: string) => Promise<void> | void;
  /** Start on the Description tab (default: false = Reviews first) */
  startWithDescription?: boolean;
  avatarFallback?: string | StaticImageData;
};

/* ---- API shapes (based on your backend) ---- */
type CommentApiItem = {
  _id: string;
  content: string;
  createdAt?: string;
  rate?: number;
  user?: { _id: string; name?: string; image?: string };
};

type CommentsResponse = { comments: CommentApiItem[] };

const ReviewProduct: React.FC<ReviewProductProps> = ({
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  description,
  reviews,
  onSubmitReview,
  startWithDescription = false,
  avatarFallback,
}) => {
  const params = useParams();
  const resName = params?.resName as string;
  const slug = params?.slug as string;

  const [tabIsDescription, setTabIsDescription] = useState(startWithDescription);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState<boolean>(!reviews); // load only if not provided
  const [error, setError] = useState<string | null>(null);
  const [fetchedReviews, setFetchedReviews] = useState<Review[]>([]);

  // const hasDescription = !!description && description.trim().length > 0;

  /** Map API -> UI */
  const toReview = (c: CommentApiItem): Review => ({
    id: c._id,
    userName: c.user?.name || "Anonymous",
    message: c.content ?? "",
    rating: c.rate ?? 5,
    avatar: c.user?.image,
    createdAt: c.createdAt,
  });

  const fetchComments = useCallback(
    async (signal?: AbortSignal) => {
      if (reviews || !resName || !slug) return; // skip if reviews passed in
      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<CommentsResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(
            slug
          )}/comment`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.comments ?? []).map(toReview);
        setFetchedReviews(list);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setError((e as Error)?.message || "Failed to load reviews.");
      } finally {
        setLoading(false);
      }
    },
    [resName, slug, reviews]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(controller.signal);
    return () => controller.abort();
  }, [fetchComments]);

  const allReviews = useMemo<Review[]>(
    () =>
      (reviews ?? fetchedReviews).map((r) => ({
        ...r,
        rating: r.rating ?? 5,
      })),
    [reviews, fetchedReviews]
  );

  const handleSend = async () => {
    const val = text.trim();
    if (!val) return;
    try {
      await onSubmitReview?.(val);
      setText("");
      // after external submit, you may want to re-fetch:
      if (!reviews) fetchComments();
    } catch (e) {
      console.error("submit review failed:", e);
    }
  };

  /* ---------- UI ---------- */
  return (
    <div className="mb-14">
      {/* Tabs */}
      <div className="flex justify-center">
        {/* <Button
          variant="none"
          className={`${
            tabIsDescription ? "text-Forange " : "text-Fbrown hover:text-Forange"
          } px-[40px] py-[23px] w-[168px] font-semibold text-[24px] transition-colors`}
          onClick={() => setTabIsDescription(true)}
        >
          Description
        </Button> */}

        <Button
          variant="none"
          className={`${
            tabIsDescription ? "text-Fbrown !cursor-default hover:text-Forange" : "text-Forange "
          } px-[40px] py-[23px] w-[168px] font-semibold text-[24px] transition-colors`}
          onClick={() => setTabIsDescription(false)}
        >
          Review({allReviews.length})
        </Button>
      </div>

      <div className="bg-FlightGray mx-[10%] w-[80%] h-[1px]" />

      {/* Description
      {tabIsDescription && (
        <div className="mx-[10%] mt-11 w-[80%] text-[16px] text-FdarkGray whitespace-pre-line">
          {hasDescription
            ? description
            : "No description is available for this dish at the moment."}
        </div>
      )} */}

      {/* Reviews */}
      {!tabIsDescription && (
        <div className="mx-auto mt-11 w-[35%]">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-10 h-10 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center">
              <p className="mb-2 text-destructive">{error}</p>
              <button
                onClick={() => fetchComments()}
                className="underline underline-offset-4"
              >
                Retry
              </button>
            </div>
          ) : allReviews.length > 0 ? (
            <Carousel opts={{ align: "start", loop: true }} className="w-full">
              <CarouselContent>
                {allReviews.map((r) => (
                  <CarouselItem key={r.id}>
                    <div className="p-1 w-full">
                      <div className="flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[230px]">
                        <div className="flex items-center gap-3">
                          <div className="rounded-full ring-2 ring-orange-100 w-10 h-10 overflow-hidden">
                            {r.avatar || avatarFallback ? (
                              <Image
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                src={r.avatar || (avatarFallback as any)}
                                alt={r.userName}
                                width={40}
                                height={40}
                                className="object-cover"
                              />
                            ) : (
                              <div className="bg-gray-200 rounded-full w-10 h-10" />
                            )}
                          </div>
                          <h2 className="font-semibold text-Fbrown text-2xl">
                            {r.userName}
                          </h2>
                          <div className="flex items-center ml-1 text-amber-500">
                            <Star className="fill-current w-4 h-4" />
                            <span className="ml-1 font-semibold">
                              {r.rating?.toFixed?.(1) ?? r.rating}
                            </span>
                          </div>
                        </div>
                        <p className="mt-3 w-[90%] text-FdarkGray text-center leading-[28px]">
                          {r.message}
                        </p>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="!bg-transparent -ml-5 !border-0 text-Forange text-9xl" />
              <CarouselNext className="!bg-transparent -mr-5 !border-0 text-Forange text-9xl" />
            </Carousel>
          ) : (
            <p className="text-FdarkGray text-center">No reviews yet.</p>
          )}

          {/* Add Review */}
          <div className="space-y-3 mt-8">
            <h4 className="font-semibold text-gray-800 text-lg">Write a Review</h4>
            <div className="flex items-start gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Share your thoughts about this dish..."
                  className="bg-gray-50 px-4 py-3 border border-gray-200 focus:border-transparent rounded-xl focus:ring-2 focus:ring-orange-500 w-full transition-all duration-200 placeholder-gray-500"
                />
                <button
                  onClick={handleSend}
                  className="top-1/2 right-3 absolute text-orange-500 hover:text-orange-600 transition-colors -translate-y-1/2"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
            {!onSubmitReview && (
              <p className="text-gray-500 text-xs">
                Tip: pass <code>onSubmitReview</code> to post reviews to your API.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewProduct;
