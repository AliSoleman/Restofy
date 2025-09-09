"use client";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  AboutMain,
  FeatureMain,
  HeroMain,
  RestaurantMain,
  TestimonialMain,
} from "@/components";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";
import SplashScreen from "@/components/general/SplashScreen";

type MainInfoResponse = {
  message: string;
  customers: number;
  meals: number;
};

const Home: React.FC = () => {
  const [customers, setCustomers] = useState<number | null>(null);
  const [meals, setMeals] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);

  const fetchMainInfo = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setErr(null);
      const { data } = await axios.get<MainInfoResponse>(
        "/api/restaurant/mainInfo",
        { headers: { "Content-Type": "application/json" }, signal }
      );
      console.log(data)
      setCustomers(data.customers ?? 0);
      setMeals(data.meals ?? 0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      if (axios.isCancel(e)) return;
      setErr(e?.message || "Failed to load main info.");
    } finally {
      setLoading(false);
    }
  }, []);

  // initial fetch with abort support
  useEffect(() => {
    const controller = new AbortController();
    fetchMainInfo(controller.signal);
    return () => controller.abort();
  }, [fetchMainInfo]);

  // keep your hash-scroll behavior
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, []);

  return (
    <div className="bg-Fwhite font-robo">
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}
      
      <div id="hero">
        <HeroMain />
      </div>

      <div id="about">
        {loading ? (
          <div className="p-6">
            <div className="flex justify-center items-center mb-6">
              <div>
                <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
                  About
                </h1>
                <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
                  Our story experience and innovation in restaurant management
                </h2>
              </div>
            </div>
            <div className="flex justify-center items-center h-64">
              <Loader />
            </div>
          </div>
        ) : err ? (
          <>
            <div className="flex justify-center items-center mb-0">
              <div>
                <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
                  About
                </h1>
                <h2 className="mt-5 mb-10 font-semibold text-Fbrown max-md:text-xl text-3xl text-center">
                  Our story experience and innovation in restaurant management
                </h2>
              </div>
            </div>
            <FetchStateCard
              variant="error"
              title="We couldn’t load the About section"
              message={
                <>
                  Something went wrong while loading our stats. Please try again
                  in a moment.
                  <br />
                  <span className="font-medium text-red-700">
                    Details:
                  </span>{" "}
                  {err}
                </>
              }
              action={{ label: "Retry", onClick: () => fetchMainInfo() }}
              className="py-6"
            />
          </>
        ) : (
          <AboutMain
            name="Restofy"
            description="We are a restaurant specializing in serving delicious dishes that combine authentic flavors and high quality. Since our establishment in 2024, we use the best fresh and local ingredients to prepare a varied menu that caters to all tastes."
            customers={customers ?? 0}
            meals={meals ?? 0}
          />
        )}
      </div>

      <div id="features">
        <FeatureMain />
      </div>

      <div id="restaurant">
        <RestaurantMain />
      </div>

      <div id="testimonials">
        <TestimonialMain />
      </div>
    </div>
  );
};

export default Home;
