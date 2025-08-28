"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {  FaUserAlt, FaPlus, FaMinus } from "react-icons/fa";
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
import { ResMenu } from "@/utils/resMenu";
import { SpecialOffersType } from "@/types/restypes";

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

// Interface for cart items with quantity
interface CartItem extends SpecialOffersType {
  id: number;
  quantity: number;
}

// Payment Form Component
const PaymentForm = ({ cartItems, totalAmount }: { cartItems: CartItem[], totalAmount: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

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
        setMessage(cardNumberResult.error.message || "Card information is invalid");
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
    const productNames = cartItems.map(item => `${item.name} (x${item.quantity})`).join(', ');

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

console.log("result/// ",result)

      if (result.error) {
        // Handle different types of Stripe errors
        let errorMessage = "حدث خطأ في الدفع";
        
        switch (result.error.code) {
          case 'incomplete_number':
            errorMessage = "رقم البطاقة غير مكتمل";
            break;
          case 'incomplete_expiry':
            errorMessage = "تاريخ انتهاء البطاقة غير مكتمل";
            break;
          case 'incomplete_cvc':
            errorMessage = "رمز الحماية غير مكتمل";
            break;
          case 'invalid_number':
            errorMessage = "رقم البطاقة غير صحيح";
            break;
          case 'invalid_expiry':
            errorMessage = "تاريخ انتهاء البطاقة غير صحيح";
            break;
          case 'invalid_cvc':
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case 'expired_card':
            errorMessage = "البطاقة منتهية الصلاحية";
            break;
          case 'incorrect_cvc':
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case 'card_declined':
            errorMessage = "تم رفض البطاقة";
            break;
          case 'insufficient_funds':
            errorMessage = "الرصيد غير كافي";
            break;
          default:
            errorMessage = result.error.message || "حدث خطأ في الدفع";
        }
        
        setMessage(errorMessage);
        console.error("Payment error:", result.error);
      } else {
        if (result.paymentIntent?.status === "succeeded") {
          router.push("/pages/success");
        } else {
          router.push("/pages/failed");
        }
      }
    } catch (error) {
      setMessage("حدث خطأ أثناء معالجة الدفع");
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
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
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
                    <Input
                      placeholder="11111"
                      {...field}
                      className="-mt-1"
                    />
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
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                  },
                  placeholder: '1234 1234 1234 1234',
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
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                    },
                    placeholder: 'MM/YY',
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
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                    },
                    placeholder: '123',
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
          {loading ? "جاري المعالجة..." : `Pay $${totalAmount}`}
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
  // Cart items with different products and quantities
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { ...ResMenu[0], id: 1, quantity: 2 },
    { ...ResMenu[1], id: 2, quantity: 1 },
    { ...ResMenu[2], id: 3, quantity: 3 },
    { ...ResMenu[3], id: 4, quantity: 1 },
    { ...ResMenu[4], id: 5, quantity: 2 },
  ]);

  // Update quantity functions
  const updateQuantity = (id: number, change: number) => {
    setCartItems(prev => 
      prev.map(item => 
        item.id === id 
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  };

  // Remove item from cart
  const removeItem = (id: number) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + ((item.price || 0) * item.quantity), 0);
  const totalAmount = subtotal;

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
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Order ({cartItems.length} items)</h2>
          
          {/* Carousel for multiple products */}
          <div className="mb-4">
            <Carousel 
              className="w-full max-w-sm mx-auto"

            >
              <CarouselContent>
                {cartItems.map((item) => (
                  <CarouselItem key={item.id}>
                    <div className="flex flex-col items-center">
                      <div className="relative mb-3">
                        <Image
                          src={item.image}
                          width={300}
                          height={200}
                          alt={item.name}
                          className="rounded-md w-full h-48 object-cover"
                        />
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                        >
                          ×
                        </button>
                      </div>
                      
                      <div className="text-center w-full">
                        <h3 className="text-lg font-medium mb-2 text-left">
                          {item.name}
                        </h3>
                        
                        <div className="flex justify-between items-center mb-3">
                          <p className="text-sm">PRICE: ${item.price || 0}</p>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="bg-gray-200 hover:bg-gray-300 rounded-full w-6 h-6 flex items-center justify-center text-sm"
                            >
                              <FaMinus className="w-2 h-2" />
                            </button>
                            <span className="mx-2 min-w-[20px] text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="bg-gray-200 hover:bg-gray-300 rounded-full w-6 h-6 flex items-center justify-center text-sm"
                            >
                              <FaPlus className="w-2 h-2" />
                            </button>
                          </div>
                        </div>
                        
                        <p className="font-bold text-left text-lg">
                          ITEM TOTAL: <span className="text-red-600">${(item.price || 0) * item.quantity}</span>
                        </p>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
              <CarouselDots />
            </Carousel>
          </div>

          {/* Order Summary */}
          <div className="mt-4 space-y-2 border-t pt-4">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${subtotal}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-red-500 border-t pt-2">
              <span>TOTAL:</span>
              <span>${totalAmount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
