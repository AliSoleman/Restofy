"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import Image from "next/image";
import Link from "next/link";
import malek from "../../../public/resources/user.png";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import Loader from "../general/Loader";
import FetchStateCard from "../general/FetchStateCard";

/** ---------- API & UI types ---------- */
type CommentApiItem = {
  _id: string;
  content: string;
  createdAt?: string;
  isAvailable?: boolean;
  user?: { _id: string; name?: string };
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
  const { data: session, status } = useSession();
  const isAuthed = !!session?.user;

  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // write-a-review state
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [postErr, setPostErr] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const focusReviewInput = () => inputRef.current?.focus();

  const fetchComments = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) {
        setError("Missing restaurant name in the URL.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { data } = await axios.get<CommentsResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/comment`,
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
    [resName]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(controller.signal);
    return () => controller.abort();
  }, [fetchComments]);

  const handlePost = async () => {
    const content = draft.trim();
    if (!content || posting || !resName) return;

    try {
      setPosting(true);
      setPostErr(null);
      setSuccessMsg(null);

      const nameFromSession =
        (session?.user as { name?: string; email?: string } | undefined)?.name ||
        (session?.user as { email?: string } | undefined)?.email?.split("@")[0] ||
        "user";

      await axios.post(
        `/api/restaurant/${encodeURIComponent(resName)}/comment`,
        { content, name: nameFromSession },
        { headers: { "Content-Type": "application/json" } }
      );

      // optimistic add
      const displayName =
        (session?.user as { name?: string } | undefined)?.name || "You";
      setItems((prev) => [
        {
          id: `temp-${Date.now()}`,
          userName: displayName,
          message: content,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setDraft("");
      setSuccessMsg("✅ Review added successfully!");
      setTimeout(() => setSuccessMsg(null), 4000);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setPostErr(e?.response?.data?.message || "Failed to post review.");
      fetchComments();
    } finally {
      setPosting(false);
    }
  };

  /* ---------------- UI states ---------------- */

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Testimonial
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
              What Are Saying Our Customers
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Testimonial
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
              What Are Saying Our Customers
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="error"
          title="We couldn’t load reviews"
          message={
            <>
              Something went wrong while loading testimonials. Please try again
              in a moment.
              <br />
              <span className="font-medium text-red-700">Details:</span> {error}
            </>
          }
          action={{ label: "Retry", onClick: () => fetchComments() }}
          className="py-10"
        />
      </>
    );
  }

  /* ---------------- Normal render ---------------- */

  return (
    <div className="mb-16">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Testimonial
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
          What Are Saying Our Customers
        </h2>
      </div>

      {items.length > 0 ? (
        <Carousel
          opts={{ align: "start", loop: true }}
          className="mx-auto w-[35%] max-md:w-[75%]"
        >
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
          <CarouselPrevious className="!bg-transparent md:-ml-5 !border-0 text-Forange text-9xl" />
          <CarouselNext className="!bg-transparent md:-mr-5 !border-0 text-Forange text-9xl" />
        </Carousel>
      ) : (
        /* --- EMPTY STATE (orange theme) --- */
        <div className="mx-auto w-[35%] max-md:w-[90%]">
          <div className="bg-orange-50/50 shadow-sm p-8 border border-orange-200/70 rounded-2xl text-center">
            <div className="flex justify-center items-center bg-white shadow mx-auto mb-4 rounded-full w-14 h-14">
              <svg
                viewBox="0 0 24 24"
                className="w-7 h-7 text-Forange"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.787 1.401 8.168L12 18.896l-7.335 3.87 1.401-8.168L.132 9.211l8.2-1.193z" />
              </svg>
            </div>

            <h3 className="font-semibold text-Fbrown text-xl">No reviews yet</h3>
            <p className="mt-2 text-FdarkGray">
              Be the first to share your experience and help others!
            </p>

            <div className="mt-5">
              {isAuthed ? (
                <button
                  onClick={focusReviewInput}
                  className="bg-Forange hover:bg-Fbrown px-5 py-2 rounded-xl font-medium text-white transition-all duration-500 ease-in-out"
                >
                  Be the first one!
                </button>
              ) : (
                <Link
                  href="/login"
                  className="bg-Forange hover:bg-Fbrown px-5 py-2 rounded-xl font-medium text-white transition-all duration-500 ease-in-out"
                >
                  Sign in & be the first!
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Write a Review — visible only when logged in */}
      {isAuthed && status !== "loading" && (
        <div className="mx-auto mt-7 w-[35%] max-md:w-[90%]">
          <h4 className="mb-2 font-semibold text-gray-800 text-lg">
            Write a Review
          </h4>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="flex justify-center items-center rounded-full ring-2 ring-orange-100 w-12 h-12 overflow-hidden">
                <Image
                  src={malek}
                  alt="Your profile"
                  className="size-[30px] object-center object-cover"
                  width={40}
                  height={40}
                />
              </div>
            </div>

            <div className="flex-1">
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePost()}
                  placeholder="Share your thoughts about this restaurant..."
                  className="bg-gray-50 px-4 py-3 pr-10 border border-gray-200 focus:border-transparent rounded-xl focus:ring-2 focus:ring-orange-500 w-full transition-all duration-200 placeholder-gray-500"
                />
                <button
                  disabled={!draft.trim() || posting}
                  onClick={handlePost}
                  className="top-1/2 right-3 absolute disabled:opacity-50 text-orange-500 hover:text-orange-600 transition-colors -translate-y-1/2 duration-200"
                  aria-label="Send"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
              {postErr && <p className="mt-2 text-destructive text-sm">{postErr}</p>}
              {successMsg && <p className="mt-2 text-green-600 text-sm">{successMsg}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestimonialRes;
