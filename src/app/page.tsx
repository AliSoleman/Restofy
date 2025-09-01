'use client';

import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { AboutMain, FeatureMain, HeroMain, RestaurantMain, TestimonialMain } from '@/components';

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

  const fetchMainInfo = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setErr(null);
      const { data } = await axios.get<MainInfoResponse>(
        '/api/restaurant/mainInfo',
        { headers: { 'Content-Type': 'application/json' }, signal }
      );
      console.log(data);
      setCustomers(data.customers ?? 0);
      setMeals(data.meals ?? 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      if (axios.isCancel(e)) return;
      setErr(e?.message || 'Failed to load main info.');
    } finally {
      setLoading(false);
    }
  }, []);

  // initial fetch
  useEffect(() => {
    const controller = new AbortController();
    fetchMainInfo(controller.signal);
    return () => controller.abort();
  }, [fetchMainInfo]);

  // keep your hash-scroll behavior
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, []);

  return (
    <div className="bg-Fwhite font-robo">
      <div id="hero">
        <HeroMain />
      </div>

      <div id="about">
        {loading ? (
          <div className="flex justify-center items-center h-[200px]">
            <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-10 h-10 animate-spin" />
          </div>
        ) : err ? (
          <div className="mx-[10%] my-6 text-center">
            <p className="mb-3 text-destructive">{err}</p>
            <button className="underline" onClick={() => fetchMainInfo()}>
              Retry
            </button>
          </div>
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
