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
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import malek from "../../../public/resources/malek.webp";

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
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // write-a-review state
  const { data: session, status } = useSession();
  const isAuthed = !!session?.user;
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [postErr, setPostErr] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const params = useParams();
  const resName = (params?.resName as string) || "";

  const fetchComments = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) return;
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

      // name the backend expects (from your Postman screenshot)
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
      setItems((prev) => [
        {
          id: `temp-${Date.now()}`,
          userName: nameFromSession,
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
      // optional: refetch to sync
      fetchComments();
    } finally {
      setPosting(false);
    }
  };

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

  return (
    <div className="mb-16">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">Testimonial</h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          What Are Saying Our Customers
        </h2>
      </div>

      {items.length > 0 ? (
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
      ) : (
        <p className="text-muted-foreground text-sm text-center">No testimonials yet.</p>
      )}

      {/* Write a Review — only when logged in */}
      {isAuthed && status !== "loading" && (
        <div className="mx-auto mt-7 w-[35%]">
          <h4 className="mb-2 font-semibold text-gray-800 text-lg">Write a Review</h4>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="rounded-full ring-2 ring-orange-100 w-12 h-12 overflow-hidden">
                <Image
                  src={malek}
                  alt="Your profile"
                  className="w-full h-full object-cover"
                  width={48}
                  height={48}
                />
              </div>
            </div>

            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePost()}
                  placeholder="Share your thoughts about this restaurant..."
                  className="bg-gray-50 px-4 py-3 border border-gray-200 focus:border-transparent rounded-xl focus:ring-2 focus:ring-orange-500 w-full transition-all duration-200 placeholder-gray-500"
                />
                <button
                  disabled={!draft.trim() || posting}
                  onClick={handlePost}
                  className="top-1/2 right-3 absolute disabled:opacity-50 text-orange-500 hover:text-orange-600 transition-colors -translate-y-1/2 duration-200"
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
