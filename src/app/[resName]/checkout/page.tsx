"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCallback, useEffect, useState } from "react";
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
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import axios from "axios";
import { useRouter } from "next/navigation";
// Initialize Stripe
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const formSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  zipCode: z.string().min(5, "Zip Code must be at least 5 digits"),
});

// Interface for cart items from API
interface CartItemApi {
  snack: string; // snack name
  img: string; // image URL
  rate: number; // rating
  clients: number; // number of clients
  price: number; // unit price
  discount: number; // discount percentage
  count: number; // quantity
  PriceItem: number; // line total
}

interface GetFromCartResponse {
  message: string;
  items: CartItemApi[];
  totalPrice: number;
}

// Payment Form Component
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
  const [message, setMessage] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      city: "",
      address: "",
      zipCode: "",
    },
  });

  const handlePayment = async (values: z.infer<typeof formSchema>) => {
    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setMessage("");

    // Get all card elements
    const cardNumber = elements.getElement(CardNumberElement);
    const cardExpiry = elements.getElement(CardExpiryElement);
    const cardCvc = elements.getElement(CardCvcElement);

    if (!cardNumber || !cardExpiry || !cardCvc) {
      setMessage("Please fill in all card details");
      setLoading(false);
      return;
    }

    // Validate card elements before proceeding
    try {
      // Check if card number is complete
      const cardNumberResult = await stripe.createToken(cardNumber);
      if (cardNumberResult.error) {
        setMessage(
          cardNumberResult.error.message || "Card information is invalid"
        );
        setLoading(false);
        return;
      }
    } catch (validationError) {
      console.error("Card validation error:", validationError);
      setMessage("Please check your card information");
      setLoading(false);
      return;
    }

    // Get product names for metadata
    const productNames = cartItems
      .map((item) => `${item.snack} (x${item.count})`)
      .join(", ");
    try {
      // Create payment intent
      const res = await fetch("/api/payment-intents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
          amount: Math.round(totalAmount * 100), // Convert to cents (must be number)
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

      console.log("API Response:", paymentData);
      console.log("Response Status:", res.status);

      if (!res.ok || !paymentData.success) {
        throw new Error(paymentData.error || `API Error: ${res.status}`);
      }

      // Confirm payment
      const result = await stripe.confirmCardPayment(paymentData.clientSecret, {
        payment_method: {
          card: cardNumber,
          billing_details: {
            email: values.email,
          },
        },
      });

      console.log("result/// ", result);

      if (result.error) {
        // Handle different types of Stripe errors
        let errorMessage = "An error occurred during payment";

        switch (result.error.code) {
          case "incomplete_number":
            errorMessage = "رقم البطاقة غير مكتمل";
            break;
          case "incomplete_expiry":
            errorMessage = "تاريخ انتهاء البطاقة غير مكتمل";
            break;
          case "incomplete_cvc":
            errorMessage = "رمز الحماية غير مكتمل";
            break;
          case "invalid_number":
            errorMessage = "رقم البطاقة غير صحيح";
            break;
          case "invalid_expiry":
            errorMessage = "تاريخ انتهاء البطاقة غير صحيح";
            break;
          case "invalid_cvc":
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case "expired_card":
            errorMessage = "البطاقة منتهية الصلاحية";
            break;
          case "incorrect_cvc":
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case "card_declined":
            errorMessage = "تم رفض البطاقة";
            break;
          case "insufficient_funds":
            errorMessage = "الرصيد غير كافي";
            break;
          default:
            errorMessage = result.error.message || "حدث خطأ في الدفع";
        }

        setMessage(errorMessage);
        console.error("Payment error:", result.error);
      } else {
        if (result.paymentIntent?.status === "succeeded") {
          alert("Payment succeeded");

          // Clean the cart after successful payment
          try {
            await axios.delete(
              `/api/restaurant/${encodeURIComponent(resName)}/CleanTheCart`,
              {
                headers: {
                  "Content-Type": "application/json",
                },
                data: {
                  email: values.email,
                },
              }
            );
            console.log("Cart cleaned successfully");
          } catch (error) {
            console.error("Failed to clean cart:", error);
          }

          router.push(`/${resName}`);
        } else {
          alert("Payment failed");
        }
      }
    } catch (error) {
      setMessage("An error occurred during payment");
      console.error("Payment error:", error);
    }

    setLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handlePayment)} className="space-y-4">
        <h3 className="text-gray-500 text-sm mb-2">1. Contact Information</h3>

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

        <h3 className="text-gray-500 text-sm mb-2">2. Delivery Information</h3>

        <div className="flex gap-4">
          {/* City */}
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem className="w-full text-left">
                <FormLabel className="!text-black ml-1">City</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="-mt-1 pl-9 pr-4 border rounded-md w-full">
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
                </div>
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
                <FormLabel className="!text-black ml-1">Address</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      placeholder="123 Main St"
                      {...field}
                      className="-mt-1"
                    />
                  </FormControl>
                </div>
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
                <FormLabel className="!text-black ml-1">Zip Code</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input placeholder="11111" {...field} className="-mt-1" />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h3 className="text-gray-500 text-sm mb-2">3. Payment Information</h3>

        {/* Card Number */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Card Number
            </label>
            <div className="p-3 border border-gray-300 rounded-md focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500">
              <CardNumberElement
                options={{
                  style: {
                    base: {
                      fontSize: "16px",
                      color: "#424770",
                      "::placeholder": {
                        color: "#aab7c4",
                      },
                    },
                  },
                  placeholder: "1234 1234 1234 1234",
                  disableLink: true,
                }}
              />
            </div>
          </div>

          {/* Expiry and CVC */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expiration Date
              </label>
              <div className="p-3 border border-gray-300 rounded-md focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500">
                <CardExpiryElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#424770",
                        "::placeholder": {
                          color: "#aab7c4",
                        },
                      },
                    },
                    placeholder: "MM/YY",
                  }}
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Security Code
              </label>
              <div className="p-3 border border-gray-300 rounded-md focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500">
                <CardCvcElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#424770",
                        "::placeholder": {
                          color: "#aab7c4",
                        },
                      },
                    },
                    placeholder: "123",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!stripe || loading}
          className="w-full bg-orange-500 text-white p-3 rounded-md hover:bg-orange-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Processing..." : `Pay $${totalAmount}`}
        </button>

        {message && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {message}
          </div>
        )}
      </form>
    </Form>
  );
};

// Main Export Component with Stripe Elements Provider
export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutPageContent />
    </Elements>
  );
}

// Main Checkout Component
const CheckoutPageContent = () => {
  const { resName } = useParams() as { resName: string };
  const { data: session, status } = useSession();
  const userEmail =
    (session?.user as { email?: string } | undefined)?.email || "";

  const [cartItems, setCartItems] = useState<CartItemApi[]>([]);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // Fetch cart data from API
  const fetchCart = useCallback(
    async (signal?: AbortSignal) => {
      if (!resName || !userEmail) return;
      try {
        setLoading(true);
        setErr(null);

        const { data } = await axios.post<GetFromCartResponse>(
          `/api/restaurant/${encodeURIComponent(resName)}/GetFromCart`,
          { email: userEmail },
          { headers: { "Content-Type": "application/json" }, signal }
        );
        console.log("Cart data from API:", data);
        setCartItems(Array.isArray(data?.items) ? data.items : []);
        setTotalPrice(data?.totalPrice ?? 0);
      } catch (e: unknown) {
        if (axios.isCancel(e)) return;
        const errorMessage =
          e instanceof Error ? e.message : "Failed to load cart.";
        setErr(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [resName, userEmail]
  );

  useEffect(() => {
    // Wait for session to resolve first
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
  // Remove item from cart
  const removeItem = async (index: number) => {
    if (!userEmail) return;

    try {
      const itemToRemove = cartItems[index];
      const { data } = await axios.delete(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(
          itemToRemove.snack
        )}/DeleteFromCart`,
        { data: { email: userEmail } }
      );

      if (data.success) {
        // تحديث الـ state بحيث ينعكس على الـ UI
        setCartItems((prev) => {
          const updated = prev.filter((_, i) => i !== index);
          const newTotal = updated.reduce(
            (sum, item) => sum + item.PriceItem,
            0
          );
          setTotalPrice(newTotal);
          return updated;
          router.refresh();
        });
      }
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
    }
  };

  // Calculate totals
  const totalAmount = totalPrice;

  // Session loading UI
  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  // Not signed in
  if (!userEmail) {
    return (
      <div className="flex flex-col justify-center items-center gap-4 h-[70vh]">
        <h3 className="text-gray-600 text-lg">
          Please sign in to proceed to checkout.
        </h3>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="border-t-2 border-b-2 border-blue-500 rounded-full w-12 h-12 animate-spin" />
      </div>
    );
  }

  if (err) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="text-center">
          <p className="mb-3 text-red-600">{err}</p>
          <button
            onClick={() => fetchCart()}
            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="text-center">
          <h3 className="text-gray-600 text-lg mb-4">Your cart is empty.</h3>
          <a
            href={`/${encodeURIComponent(resName)}`}
            className="bg-orange-500 text-white px-6 py-3 rounded hover:bg-orange-600"
          >
            Continue Shopping
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row gap-6 w-full pl-[156px]">
        {/* Left Section - Payment Form */}
        <div className="bg-white p-6 rounded-lg shadow-md w-[745px]">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Checkout
          </h2>
          <PaymentForm cartItems={cartItems} totalAmount={totalAmount} />
        </div>

        {/* Right Section - Order Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md w-[400px] max-h-[600px]">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Order ({cartItems.length} items)
          </h2>

          {/* Carousel for multiple products */}
          <div className="mb-4">
            <Carousel className="w-full max-w-sm mx-auto">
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
                          className="rounded-md w-80 h-48 object-cover object-center justify-center items-center"
                        />
                        <button
                          onClick={() => removeItem(index)}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                        >
                          ×
                        </button>
                      </div>

                      <div className="text-center w-full">
                        <h3 className="text-lg font-medium mb-2 text-left">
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
                          <p className="text-sm text-green-600 mb-2">
                            Discount: {item.discount}% OFF
                          </p>
                        )}

                        <p className="font-bold text-left text-lg">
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
              <CarouselPrevious className="left-1 " size="sm" />
              <CarouselNext className="right-2" size="sm" />
              <CarouselDots />
            </Carousel>
          </div>

          {/* Order Summary */}
          <div className="mt-4 space-y-2 pt-4">
            <div className="flex justify-between font-bold text-lg text-red-500 border-t pt-2">
              <span>TOTAL:</span>
              <span>${totalAmount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
