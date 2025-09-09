"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FaUserAlt } from "react-icons/fa";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselDots,
} from "@/components/ui/carousel";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import axios from "axios";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

/* ---------------- Stripe ---------------- */
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* ---------------- Validation ---------------- */
const formSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  zipCode: z.string().min(5, "Zip Code must be at least 5 digits"),
});

/* ---------------- API Types ---------------- */
interface CartItemApi {
  snack: string;
  img: string;
  rate: number;
  clients: number;
  price: number;
  discount: number;
  count: number;
  PriceItem: number;
}
interface GetFromCartResponse {
  message: string;
  items: CartItemApi[];
  totalPrice: number;
}

/* =========================================================
   Payment Form
========================================================= */
const PaymentForm = ({
  cartItems,
  totalAmount,
}: {
  cartItems: CartItemApi[];
  totalAmount: number;
}) => {
  const router = useRouter();
  const { resName } = useParams() as { resName: string };
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", city: "", address: "", zipCode: "" },
  });

  const handlePayment = async (values: z.infer<typeof formSchema>) => {
    if (!stripe || !elements) return;

    setLoading(true);
    setMessage(null);

    try {
      const cardNumber = elements.getElement(CardNumberElement);
      const cardExpiry = elements.getElement(CardExpiryElement);
      const cardCvc = elements.getElement(CardCvcElement);

      if (!cardNumber || !cardExpiry || !cardCvc) {
        setMessage({ type: "error", text: "Please fill in all card details" });
        setLoading(false);
        return;
      }

      // Light validation (createToken will validate number presence/format)
      const tokenCheck = await stripe.createToken(cardNumber);
      if (tokenCheck.error) {
        setMessage({
          type: "error",
          text: tokenCheck.error.message || "Card information is invalid",
        });
        setLoading(false);
        return;
      }

      // Build metadata
      const productNames = cartItems
        .map((item) => `${item.snack} (x${item.count})`)
        .join(", ");

      // Create PaymentIntent
      const res = await fetch("/api/payment-intents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          amount: Math.round(totalAmount * 100), // cents
          currency: "usd",
          metadata: {
            productName: productNames,
            city: values.city,
            address: values.address,
            zipCode: values.zipCode,
          },
        }),
      });

      const paymentData = await res.json();
      if (!res.ok || !paymentData.success) {
        throw new Error(paymentData.error || `API Error: ${res.status}`);
      }

      // Confirm the payment
      const result = await stripe.confirmCardPayment(paymentData.clientSecret, {
        payment_method: {
          card: cardNumber,
          billing_details: { email: values.email },
        },
      });

      if (result.error) {
        // Friendly messages
        const codes: Record<string, string> = {
          incomplete_number: "Card number is incomplete",
          incomplete_expiry: "Expiry date is incomplete",
          incomplete_cvc: "CVC is incomplete",
          invalid_number: "Card number is invalid",
          invalid_expiry: "Expiry date is invalid",
          invalid_cvc: "CVC is invalid",
          expired_card: "This card has expired",
          incorrect_cvc: "The CVC is incorrect",
          card_declined: "The card was declined",
          insufficient_funds: "Insufficient funds",
        };
        const msg =
          (result.error.code && codes[result.error.code]) ||
          result.error.message ||
          "Payment failed";
        setMessage({ type: "error", text: msg });
      } else if (result.paymentIntent?.status === "succeeded") {
        setMessage({ type: "success", text: "Payment succeeded" });
        // Clean cart
        try {
          await axios.delete(
            `/api/restaurant/${encodeURIComponent(resName)}/CleanTheCart`,
            {
              headers: { "Content-Type": "application/json" },
              data: { email: values.email },
            }
          );
        } catch (e) {
          // Non-blocking
          console.error("Cart clean failed:", e);
        }
        // Go back to restaurant page
        router.push(`/${resName}`);
      } else {
        setMessage({ type: "error", text: "Payment failed" });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "An error occurred during payment" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handlePayment)} className="space-y-4">
        <h3 className="mb-2 text-gray-500 text-sm">1. Contact Information</h3>

        {/* Email */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="w-full text-left">
              <FormLabel className="!text-black">Email</FormLabel>
              <div className="relative">
                <FaUserAlt className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                <FormControl>
                  <Input
                    required
                    placeholder="your@email.com"
                    {...field}
                    className="-mt-1 pl-9"
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <h3 className="mb-2 text-gray-500 text-sm">2. Delivery Information</h3>

        <div className="flex gap-4">
          {/* City */}
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem className="w-full text-left">
                <FormLabel className="ml-1 !text-black">City</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="-mt-1 pr-4">
                      <SelectValue placeholder="Select a city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cairo">Cairo</SelectItem>
                      <SelectItem value="alexandria">Alexandria</SelectItem>
                      <SelectItem value="giza">Giza</SelectItem>
                      <SelectItem value="luxor">Luxor</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Address */}
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="w-full text-left">
                <FormLabel className="ml-1 !text-black">Address</FormLabel>
                <FormControl>
                  <Input
                    placeholder="123 Main St"
                    {...field}
                    className="-mt-1"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Zip Code */}
          <FormField
            control={form.control}
            name="zipCode"
            render={({ field }) => (
              <FormItem className="w-full text-left">
                <FormLabel className="ml-1 !text-black">Zip Code</FormLabel>
                <FormControl>
                  <Input placeholder="11111" {...field} className="-mt-1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h3 className="mb-2 text-gray-500 text-sm">3. Payment Information</h3>

        {/* Card Number */}
        <div className="space-y-4">
          <div>
            <label className="block mb-2 font-medium text-gray-700 text-sm">
              Card Number
            </label>
            <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
              <CardNumberElement
                options={{
                  style: {
                    base: {
                      fontSize: "16px",
                      color: "#424770",
                      "::placeholder": { color: "#aab7c4" },
                    },
                  },
                  placeholder: "1234 1234 1234 1234",
                  disableLink: true,
                }}
              />
            </div>
          </div>

          {/* Expiry & CVC */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block mb-2 font-medium text-gray-700 text-sm">
                Expiration Date
              </label>
              <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
                <CardExpiryElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#424770",
                        "::placeholder": { color: "#aab7c4" },
                      },
                    },
                    placeholder: "MM/YY",
                  }}
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block mb-2 font-medium text-gray-700 text-sm">
                Security Code
              </label>
              <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
                <CardCvcElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#424770",
                        "::placeholder": { color: "#aab7c4" },
                      },
                    },
                    placeholder: "123",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!stripe || loading}
          className="bg-Forange hover:bg-Fbrown disabled:opacity-50 p-3 rounded-md w-full text-white transition-colors"
        >
          {loading ? "Processing..." : `Pay $${totalAmount}`}
        </button>

        {message && (
          <div
            className={`mt-4 px-3 py-2 rounded-md text-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
            role="status"
            aria-live="polite"
          >
            {message.text}
          </div>
        )}
      </form>
    </Form>
  );
};

/* =========================================================
   Wrapper with Stripe Elements
========================================================= */
export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutPageContent />
    </Elements>
  );
}

/* =========================================================
   Main Checkout Component (with cart, removing, loaders, errors)
========================================================= */
const CheckoutPageContent = () => {
  const { resName } = useParams() as { resName: string };
  const { data: session, status } = useSession();
  const userEmail =
    (session?.user as { email?: string } | undefined)?.email || "";

  const [cartItems, setCartItems] = useState<CartItemApi[]>([]);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchCart = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName || !userEmail) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setErr(null);
        const { data } = await axios.post<GetFromCartResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/GetFromCart`,
          { email: userEmail },
          { headers: { "Content-Type": "application/json" }, signal }
        );
        setCartItems(Array.isArray(data?.items) ? data.items : []);
        setTotalPrice(data?.totalPrice ?? 0);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        const msg = e instanceof Error ? e.message : "Failed to load cart.";
        setErr(msg);
      } finally {
        setLoading(false);
      }
    },
    [resName, userEmail]
  );

  useEffect(() => {
    if (status === "loading") return;
    if (!userEmail) {
      setLoading(false);
      return;
    }
    const c = new AbortController();
    fetchCart(c.signal);
    return () => c.abort();
  }, [fetchCart, status, userEmail]);

  const router = useRouter();

  // Remove item (optimistic + sync)
  const removeItem = async (index: number) => {
    if (!userEmail) return;
    const itemToRemove = cartItems[index];
    if (!itemToRemove) return;

    // Optimistically update UI
    setCartItems((prev) => prev.filter((_, i) => i !== index));
    setTotalPrice((prev) => {
      const delta = itemToRemove.PriceItem || 0;
      const next = Math.max(0, (prev || 0) - delta);
      return Number(next.toFixed(2));
    });

    try {
      await axios.delete(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(
          itemToRemove.snack
        )}/DeleteFromCart`,
        { data: { email: userEmail } }
      );
      // Re-fetch to ensure server truth (quantities, totals)
      fetchCart();
      // If you're using Next.js caching for the page, this helps
      router.refresh();
    } catch (error) {
      // Rollback by refetching the whole cart
      await fetchCart();
      console.error("Failed to remove item from cart:", error);
    }
  };

  const totalAmount = useMemo(() => totalPrice, [totalPrice]);

  /* ---------------- UI states ---------------- */

  if (status === "loading") {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-6 font-semibold text-Forange text-2xl text-center">
              Check out
            </h1>
            <h2 className="mt-4 mb-8 font-semibold text-Fbrown text-3xl text-center">
              Processing…
            </h2>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="empty"
          title="Please sign in to proceed to checkout"
          message="Your items are tied to your account."
          action={{ label: "Sign in", href: "/login" }}
          className="py-12"
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-10">
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="error"
          title="We couldn’t load your cart"
          message={
            <>
              Something went wrong while loading your cart. Please try again.
              <br />
              <span className="font-medium text-red-700">Details:</span> {err}
            </>
          }
          action={{ label: "Retry", onClick: () => fetchCart() }}
          className="py-12"
        />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-[10%] my-12">
        <FetchStateCard
          variant="empty"
          title="Your cart is empty"
          message="Browse meals and add your favorites."
          action={{
            label: "Browse Meals",
            href: `/${encodeURIComponent(resName)}`,
          }}
          className="py-12"
        />
      </div>
    );
  }

  /* ---------------- Normal render ---------------- */
  return (
    <div className="flex justify-center items-center p-4 min-h-screen">
      <div className="flex flex-col-reverse md:flex-row  gap-6 md:pl-[156px] w-full">
        {/* Left: Payment Form */}
        <div className="bg-white shadow-md p-6 rounded-lg w-full md:w-[745px]">
          <h2 className="mb-4 font-semibold text-gray-800 text-2xl">
            Checkout
          </h2>
          <PaymentForm cartItems={cartItems} totalAmount={totalAmount} />
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white shadow-md p-6 rounded-lg w-full md:w-[400px] max-h-[600px]">
          <h2 className="mb-4 font-semibold text-gray-800 text-2xl">
            Order ({cartItems.length} items)
          </h2>

          <div className="mb-4">
            <Carousel className="mx-auto w-full max-w-sm">
              <CarouselContent>
                {cartItems.map((item, index) => (
                  <CarouselItem key={`${item.snack}-${index}`}>
                    <div className="flex flex-col items-center">
                      <div className="relative mb-3">
                        <Image
                          src={item.img || "/resources/spf4.webp"}
                          width={300}
                          height={200}
                          alt={item.snack}
                          className="rounded-md w-80 h-48 object-center object-cover"
                        />
                        <button
                          onClick={() => removeItem(index)}
                          className="top-2 right-2 absolute flex justify-center items-center bg-red-500 hover:bg-red-600 rounded-full w-6 h-6 text-white text-sm"
                          aria-label={`Remove ${item.snack}`}
                        >
                          ×
                        </button>
                      </div>

                      <div className="w-full text-center">
                        <h3 className="mb-2 font-medium text-lg text-left">
                          {item.snack}
                        </h3>

                        <div className="flex justify-between items-center mb-3">
                          <p className="text-sm">PRICE: ${item.price}</p>
                          <div className="flex items-center gap-2">
                            <span className="mx-2 min-w-[20px] text-center">
                              Count: {item.count}
                            </span>
                          </div>
                        </div>

                        {item.discount > 0 && (
                          <p className="mb-2 text-green-600 text-sm">
                            Discount: {item.discount}% OFF
                          </p>
                        )}

                        <p className="font-bold text-lg text-left">
                          ITEM TOTAL:{" "}
                          <span className="text-red-600">
                            ${item.PriceItem}
                          </span>
                        </p>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-1" size="sm" />
              <CarouselNext className="right-2" size="sm" />
              <CarouselDots />
            </Carousel>
          </div>

          {/* Order Summary */}
          <div className="space-y-2 mt-4 pt-4">
            <div className="flex justify-between pt-2 border-t font-bold text-red-500 text-lg">
              <span>TOTAL:</span>
              <span>${totalAmount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
