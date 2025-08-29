"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { useParams } from "next/navigation"; // 🔸

/** ---------- API & UI types ---------- */
type CommentApiItem = {
  _id: string;
  content: string;
  createdAt?: string;
  isAvailable?: boolean;
  user?: { _id: string; name: string };
};

type CommentsResponse = { comments: CommentApiItem[] };

type Testimonial = {
  id: string;
  userName: string;
  message: string;
  createdAt?: string;
};

const mapToTestimonial = (c: CommentApiItem): Testimonial => ({
  id: c._id,
  userName: c.user?.name || "Anonymous",
  message: c.content || "",
  createdAt: c.createdAt,
});

/** ---------- Component ---------- */
const TestimonialRes: React.FC = () => {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const params = useParams();                            // 🔸
  const resName = (params?.resName as string) || "";     // 🔸 expects app/[resName]/...

  const fetchComments = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return; // param not ready on first render
      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<CommentsResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/comment`, // 🔸
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.comments ?? [])
          .filter((c) => c.isAvailable !== false)
          .map(mapToTestimonial);

        setItems(list);
      } catch (err: unknown) {
        if (axios.isCancel(err)) return;
        setError((err as Error)?.message || "Failed to fetch testimonials.");
      } finally {
        setLoading(false);
      }
    },
    [resName] // 🔸
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(controller.signal);
    return () => controller.abort();
  }, [fetchComments]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <h1 className="font-bold text-gray-800 text-2xl">Testimonial</h1>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-16 py-10 w-full text-center">
        <p className="mb-3 text-destructive">{error}</p>
        <button onClick={() => fetchComments()} className="underline underline-offset-4">
          Retry
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mb-16 py-10 w-full text-center">
        <p className="text-muted-foreground text-sm">No testimonials yet.</p>
      </div>
    );
  }

  return (
    <div className="mb-16">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">Testimonial</h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          What Are Saying Our Customers
        </h2>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-[35%]">
        <CarouselContent>
          {items.map((t) => (
            <CarouselItem key={t.id}>
              <div className="p-1 w-full">
                <div className="flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[213px]">
                  <h2 className="w-full font-semibold text-Fbrown text-2xl text-center">
                    {t.userName}
                  </h2>
                  <p className="w-[90%] text-FdarkGray text-center leading-[30px]">
                    {t.message}
                  </p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="!bg-transparent -ml-5 !border-0 text-Forange text-9xl" />
        <CarouselNext className="!bg-transparent -mr-5 !border-0 text-Forange text-9xl" />
      </Carousel>
    </div>
  );
};

export default TestimonialRes;
