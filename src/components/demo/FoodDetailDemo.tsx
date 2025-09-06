"use client";

import Image, { StaticImageData } from "next/image";
import React, { useMemo, useRef, useState } from "react";
import { Button } from "../ui/button";
import {
  Star,
  Star as StarFill,
  Plus,
  Minus,
  ShoppingCart,
  Tag,
  CheckCircle2,
  XCircle,
  Info,
  Loader2,
} from "lucide-react";
import { useSession } from "next-auth/react";

/** Props you can pass from the product page */
export type FoodDetailProps = {
  foodId?: string;
  foodName: string;
  restaurantName: string;
  description?: string;
  /** Base price */
  price: number;
  /** Absolute discount amount (not percent). If present, we compute final price */
  discount?: number;
  rating?: number;        // e.g. 4.8
  reviewCount?: number;   // e.g. 140
  image: string | StaticImageData;
  // eslint-disable-next-line no-unused-vars
  onAddToCart?: (args: { foodId?: string; quantity: number }) => Promise<void> | void;
};

/* ---------------- Demo helpers (no API) ---------------- */
const slugify = (text: string) =>
  (text || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type CartItem = { slug: string; name: string; count: number };

function getCartKey(email: string, resName: string) {
  return `cart:${email}:${resName}`;
}

function readCart(email: string, resName: string): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getCartKey(email, resName));
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeCart(email: string, resName: string, items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getCartKey(email, resName), JSON.stringify(items));
  } catch {
    /* ignore quota errors in demo */
  }
}

/* ---------------- Stars ---------------- */
const Stars: React.FC<{ rating: number; size?: number; className?: string }> = ({
  rating,
  size = 18,
  className = "",
}) => {
  const full = Math.floor(rating ?? 0);
  const hasHalf = (rating ?? 0) - full >= 0.5; // shown as empty star for simplicity
  const stars = Array.from({ length: 5 }, (_, i) => i < full);
  return (
    <div className={`flex items-center ${className}`}>
      {stars.map((isFull, i) =>
        isFull ? (
          <StarFill key={i} className="fill-yellow-400 text-yellow-400" style={{ width: size, height: size }} />
        ) : (
          <Star key={i} className="text-yellow-400" style={{ width: size, height: size }} />
        )
      )}
      {hasHalf && <Star className="opacity-70 -ml-0.5 text-yellow-400" style={{ width: size, height: size }} />}
    </div>
  );
};

type NoticeType = "success" | "error" | "info";
type Notice = { type: NoticeType; text: string };

const FoodDetailDemo: React.FC<FoodDetailProps> = ({
  foodId,
  foodName,
  restaurantName,
  description = "",
  price,
  discount = 0,
  rating = 0,
  reviewCount = 0,
  image,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // pretty banner state
  const [notice, setNotice] = useState<Notice | null>(null);
  const clearTimer = useRef<NodeJS.Timeout | null>(null);
  const showNotice = (n: Notice, ms = 3000) => {
    setNotice(n);
    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => setNotice(null), ms);
  };

  const { data: session, status } = useSession();
  const userEmail = (session?.user as { email?: string } | undefined)?.email || "";

  const hasDiscount = (discount ?? 0) > 0;
  const finalPrice = hasDiscount ? Math.max(0, price - discount) : price;
  const savingsPct = useMemo(() => {
    if (!hasDiscount || price <= 0) return null;
    return Math.round((discount / price) * 100);
  }, [discount, price, hasDiscount]);

  const handleQuantityChange = (delta: number) =>
    setQuantity((prev) => Math.max(1, prev + delta));

  /* ---------------- Demo add-to-cart (localStorage) ---------------- */
  const handleAddToCart = async () => {
    try {
      setIsAddingToCart(true);
      setNotice(null);

      // allow parent override
      if (onAddToCart) {
        await onAddToCart({ foodId, quantity });
        showNotice({ type: "success", text: "Added to cart" });
        return;
      }

      if (!userEmail && status !== "loading") {
        showNotice({ type: "info", text: "Please sign in to add items to your cart." });
        return;
      }

      // demo local cart storage
      await sleep(400); // simulate latency
      const slug = slugify(foodName);
      const cart = readCart(userEmail, restaurantName);
      const existing = cart.find((c) => c.slug === slug);
      if (existing) {
        existing.count += quantity;
      } else {
        cart.push({ slug, name: foodName, count: quantity });
      }
      writeCart(userEmail, restaurantName, cart);

      showNotice({ type: "success", text: "Added to cart" });
    } catch {
      showNotice({ type: "error", text: "Failed to add to cart (demo)." });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const bannerClasses =
    notice?.type === "success"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : notice?.type === "error"
      ? "bg-red-50 text-red-700 ring-red-200"
      : "bg-orange-50 text-orange-700 ring-orange-200";

  const BannerIcon =
    notice?.type === "success" ? CheckCircle2 : notice?.type === "error" ? XCircle : Info;

  return (
    <article className="mb-12 px-4 lg:px-0" aria-label={`Details for ${foodName}`}>
      <div className="mx-auto max-w-7xl">
        {/* header */}
        <header className="mb-4 lg:mb-6">
          <h1 className="font-bold text-Fbrown text-2xl lg:text-3xl tracking-tight">{foodName}</h1>
          <p className="mt-1 text-FdarkGray text-sm">
            From <span className="font-medium capitalize">{restaurantName}</span>
          </p>
        </header>

        <div className="gap-8 grid grid-cols-1 lg:grid-cols-2">
          {/* Image */}
          <section className="relative">
            <div className="relative bg-white shadow-sm rounded-2xl ring-1 ring-black/5 overflow-hidden">
              <Image
                src={image}
                alt={`Image of ${foodName}`}
                width={1600}
                height={1200}
                className="w-full h-auto object-cover"
                priority
              />

              {/* price badges */}
              <div className="top-4 right-4 absolute flex flex-col items-end gap-2">
                <div className="bg-gradient-to-r from-Forange to-orange-600 shadow-lg px-3 py-1.5 rounded-full font-semibold text-white text-base">
                  ${finalPrice.toFixed(2)}
                </div>
                {hasDiscount && (
                  <div className="flex items-center gap-1 bg-white/95 shadow px-2.5 py-1 rounded-full font-medium text-orange-600 text-xs">
                    <Tag className="w-4 h-4" />
                    <span>Save ${discount.toFixed(2)}</span>
                    {typeof savingsPct === "number" && (
                      <span className="opacity-80 ml-1">({savingsPct}% off)</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Sticky purchase panel */}
          <aside className="lg:top-24 lg:sticky">
            <div className="bg-white shadow-sm p-6 lg:p-7 rounded-2xl ring-1 ring-black/5">
              {/* rating */}
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2">
                  <Stars rating={rating ?? 0} />
                  <span className="font-semibold text-gray-900">{(rating ?? 0).toFixed(1)}</span>
                </div>
                <span className="text-gray-500 text-sm">({reviewCount ?? 0}+ reviews)</span>
              </div>

              <hr className="my-5 border-gray-100" />

              {/* qty */}
              <div className="flex justify-between items-center gap-3">
                <span className="text-gray-600">Quantity</span>
                <div className="flex items-center gap-1.5 bg-gray-50 p-1 border border-gray-200 rounded-lg">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="hover:bg-white disabled:opacity-50 w-8 h-8"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-10 font-semibold tabular-nums text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    className="hover:bg-white w-8 h-8"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <hr className="my-5 border-gray-100" />

              {/* totals */}
              <div className="flex justify-between items-end">
                <div className="text-gray-600">Total</div>
                <div className="flex items-center gap-2">
                  {hasDiscount && (
                    <span className="font-medium text-gray-400 line-through">
                      ${(price * quantity).toFixed(2)}
                    </span>
                  )}
                  <span className="font-bold text-Forange text-2xl">
                    ${(finalPrice * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* CTA */}
              <Button
                onClick={handleAddToCart}
                disabled={isAddingToCart || status === "loading"}
                className="bg-Forange hover:bg-Fbrown disabled:opacity-70 mt-5 px-6 py-6 rounded-xl focus:ring-4 focus:ring-orange-200 w-full font-semibold text-white transition-all duration-300"
                size="lg"
              >
                {isAddingToCart ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Adding...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    {`Add ${quantity} to Cart`}
                  </span>
                )}
              </Button>

              {/* pretty status banner */}
              {notice && (
                <div className="mt-3 transition-all duration-300 ease-out">
                  <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm shadow-sm ring-1 ${bannerClasses}`}
                  >
                    <BannerIcon className="w-4 h-4" />
                    <span>{notice.text}</span>
                  </div>
                </div>
              )}
            </div>

            {/* description card */}
            {!!description && (
              <div className="bg-white/70 shadow-sm backdrop-blur-md mt-4 p-4 border border-black/5 rounded-xl">
                <h3 className="mb-1 font-semibold text-Fbrown">About this dish</h3>
                <p className="text-FdarkGray leading-relaxed">{description}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
};

export default FoodDetailDemo;
