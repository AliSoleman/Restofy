"use client";

import React, { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import Image, { StaticImageData } from "next/image";
import malek from "../../../public/resources/malek.webp";

/** ---------- Types ---------- */
export type Testimonial = {
  id: string;
  userName: string;
  message: string;
  createdAt?: string;
};

type TestimonialResProps = {
  /** Data already fetched by the page */
  items: Testimonial[];
  /** Optional avatar shown in the “Write a Review” box */
  avatarFallback?: string | StaticImageData;
  /** Optional headings */
  heading?: string;
  subheading?: string;
};

/** ---------- Component (no fetching) ---------- */
const ReviewProduct: React.FC<TestimonialResProps> = ({
  items,
  avatarFallback = malek,
  heading = "Testimonial",
  subheading = "What Are Saying Our Customers",
}) => {
  const [draft, setDraft] = useState("");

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

      {items.length === 0 ? (
        <div className="mb-16 py-10 w-full text-center">
          <p className="text-muted-foreground text-sm">No testimonials yet.</p>
        </div>
      ) : (
        <>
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

          {/* Write a Review (UI only; no submit handler) */}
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
                    placeholder="Share your thoughts about this dish..."
                    className="bg-gray-50 px-4 py-3 border border-gray-200 focus:border-transparent rounded-xl focus:ring-2 focus:ring-orange-500 w-full transition-all duration-200 placeholder-gray-500"
                  />
                  <button
                    type="button"
                    className="top-1/2 right-3 absolute text-orange-500 hover:text-orange-600 transition-colors -translate-y-1/2 duration-200"
                    // no-op: parent can wrap/replace this with a handler if needed
                    onClick={() => setDraft("")}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReviewProduct;
