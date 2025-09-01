"use client";

import React, { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import Image, { StaticImageData } from "next/image";
import malek from "../../../public/resources/malek.webp";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";

/** ---------- Types ---------- */
export type Testimonial = {
  id: string;
  userName: string;
  message: string;
  createdAt?: string;
};

type ReviewProductProps = {
  /** Data already fetched by the page (no fetching here) */
  items: Testimonial[];
  /** Optional avatar shown in the “Write a Review” box */
  avatarFallback?: string | StaticImageData;
  /** Optional headings */
  heading?: string;
  subheading?: string;
  /** Optional overrides; if omitted we read from the URL via useParams */
  resName?: string;
  snackSlug?: string; // e.g. "shawrma"
};

/** ---------- Component (no fetching) ---------- */
const ReviewProduct: React.FC<ReviewProductProps> = ({
  items,
  avatarFallback = malek,
  heading = "Testimonial",
  subheading = "What Are Saying Our Customers",
  resName: resNameProp,
  snackSlug: snackSlugProp,
}) => {
  // local list so we can optimistic-update after posting
  const [list, setList] = useState<Testimonial[]>(items);
  useEffect(() => setList(items), [items]);

  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [postErr, setPostErr] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data: session, status } = useSession();
  const isAuthed = !!session?.user;

  // If not passed via props, grab from route: /[resName]/[proName]
  const params = useParams();
  const resName = resNameProp ?? ((params?.resName as string) || "");
  const snackSlug = snackSlugProp ?? ((params?.proName as string) || "");

  const handlePost = async () => {
    const content = draft.trim();
    if (!content || posting) return;
    if (!resName || !snackSlug) {
      setPostErr("Missing restaurant or snack in URL.");
      return;
    }

    try {
      setPosting(true);
      setPostErr(null);
      setSuccessMsg(null);

      // Your API expects "username"
      const username =
        (session?.user as { name?: string; email?: string } | undefined)?.name ||
        (session?.user as { email?: string } | undefined)?.email?.split("@")[0] ||
        "user";

      await axios.post(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(
          snackSlug
        )}/comment`,
        { content, username },
        { headers: { "Content-Type": "application/json" } }
      );

      // Optimistic add
      setList((prev) => [
        {
          id: `temp-${Date.now()}`,
          userName: username,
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
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="mb-16">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          {heading}
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
          {subheading}
        </h2>
      </div>

      {list.length === 0 ? (
        <div className="mb-16 py-10 w-full text-center">
          <p className="text-muted-foreground text-sm">No testimonials yet.</p>
        </div>
      ) : (
        <>
          <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-[35%]">
            <CarouselContent>
              {list.map((t) => (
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
        </>
      )}

      {/* Write a Review — visible only when logged in */}
      {isAuthed && status !== "loading" && (
        <div className="mx-auto mt-7 w-[35%]">
          <h4 className="mb-2 font-semibold text-gray-800 text-lg">Write a Review</h4>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="rounded-full ring-2 ring-orange-100 w-12 h-12 overflow-hidden">
                <Image
                  src={avatarFallback}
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
                  placeholder="Share your thoughts about this dish..."
                  className="bg-gray-50 px-4 py-3 border border-gray-200 focus:border-transparent rounded-xl focus:ring-2 focus:ring-orange-500 w-full transition-all duration-200 placeholder-gray-500"
                />
                <button
                  type="button"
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

export default ReviewProduct;
