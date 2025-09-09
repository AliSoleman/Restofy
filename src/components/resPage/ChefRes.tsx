"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { TheCard } from "@/components";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { useParams } from "next/navigation";
import Loader from "../general/Loader";
import FetchStateCard from "../general/FetchStateCard";
import { SpecialOffersType } from "@/types/restypes";

/** ---------- API & UI types ---------- */
type ChefApiItem = {
  _id: string;
  name: string;
  bio?: string;
  image?: string;
  restaurant?: string;
};

type ChefsResponse = { chefs: ChefApiItem[] };

/** ---------- Mapper into your existing TheCard type ---------- */
const mapToSpecialOffer = (c: ChefApiItem): SpecialOffersType => ({
  image: c.image || "/resources/chef1.webp",
  offer: false,
  price: null,
  oldPrice: null,
  description: c.bio || "No bio provided",
  buttonText: null,
  name: c.name,
  starNum: "5K", // TODO: replace when backend provides rating
  dish: "+30",   // TODO: replace when backend provides stats
  client: "+200",
  link: "#",
});

const ChefRes: React.FC = () => {
  const params = useParams();
  const resName = (params?.resName as string) || "";

  const [items, setItems] = useState<SpecialOffersType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchChefs = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName) {
        setErr("Missing restaurant name in the URL.");
        setItems([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.get<ChefsResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/chef`,
          { headers: { "Content-Type": "application/json" }, signal }
        );

        const list = (data?.chefs ?? []).map(mapToSpecialOffer);
        setItems(list);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        setErr((e as Error)?.message || "Failed to fetch chefs.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [resName]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchChefs(controller.signal);
    return () => controller.abort();
  }, [fetchChefs]);

  /* ---------- Loading ---------- */
  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  /* ---------- Error ---------- */
  if (err) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="error"
          title="We couldn’t load chefs"
          message={
            <>
              Something went wrong while loading chefs. Please try again in a
              moment.
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Try again", onClick: () => fetchChefs() }}
          className="py-16"
        />
      </>
    );
  }

  /* ---------- Empty ---------- */
  if (items.length === 0) {
    return (
      <>
        <div className="flex justify-center items-center mb-0">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Chef
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center">
              Get to know our chefs
            </h2>
          </div>
        </div>
        <FetchStateCard
          variant="empty"
          title="No chefs found"
          message="This restaurant hasn't added chefs yet. Please check back later!"
          className="py-16"
        />
      </>
    );
  }

  /* ---------- Success ---------- */
  return (
    <div className="mx-[10%] max-md:mx-[12.5%]">
      <div>
        <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
          Chef
        </h1>
        <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
          Get to know our chefs
        </h2>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="mx-auto w-full">
        <CarouselContent>
          {items.map((chef, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1 w-full">
                <TheCard items={chef} isChefCard />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="!bg-transparent md:-ml-5 !border-0 text-Forange text-9xl" />
        <CarouselNext className="!bg-transparent md:-mr-5 !border-0 text-Forange text-9xl" />
      </Carousel>
    </div>
  );
};

export default ChefRes;
