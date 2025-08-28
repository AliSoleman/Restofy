"use client";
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
import { Types } from "mongoose";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [region, setRegion] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const cardNumber = elements?.getElement(CardNumberElement);
    if (!stripe || !cardNumber) {
      setLoading(false);
      return;
    }

    const res = await fetch("/api/create-payment-intent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: 1000,
        Id: new Types.ObjectId("6814a627eb324b83ba8f6b4a"),
        email,
        region,
      }),
    });

    const { clientSecret } = await res.json();

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardNumber,
        billing_details: {
          email,
        },
      },
    });

    if (result.error) {
      setMessage(result.error.message || "حدث خطأ");
      router.push("/pages/failed");
    } else {
      if (result.paymentIntent?.status === "succeeded") {
        router.push("/pages/success");
      } else {
        router.push("/pages/failed");
      }
    }

    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "#fff",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        width: "100%",
        maxWidth: "450px",
        margin: "auto",
      }}
    >
      <h3 style={{ marginBottom: "20px", textAlign: "center", color: "#333" }}>
        تفاصيل الدفع
      </h3>

      {/* Email */}
      <label style={{ fontWeight: "bold", display: "block", marginBottom: "5px",color : "black" }}>
      Email
           </label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "15px",
          borderRadius: "6px",
          border: "1px solid #ccc",
        }}
      />

      {/* Card Number */}
      <label style={{ fontWeight: "bold", marginBottom: "5px", display: "block",color : "black" }}>
        Card Number     
         </label>
      <div
        style={{
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "6px",
          marginBottom: "15px",
        }}
      >
        <CardNumberElement />
      </div>

      {/* Expiry + CVC */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontWeight: "bold", display: "block", marginBottom: "5px", color: "black" }}>
            Expiration Date
          </label>
          <div
            style={{
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "6px",
            }}
          >
            <CardExpiryElement />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontWeight: "bold", display: "block", marginBottom: "5px", color: "black" }}>
            Security code
          </label>
          <div
            style={{
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "6px",
            }}
          >
            <CardCvcElement />
          </div>
        </div>
      </div>

      {/* Region */}
      <label style={{ fontWeight: "bold", display: "block", marginBottom: "5px", color: "black" }}>
        Region
      </label>
      <input
        type="text"
        value={region}
        onChange={(e) => setRegion(e.target.value)}
        placeholder="Country"
        required
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "20px",
          borderRadius: "6px",
          border: "1px solid #ccc",
        }}
      />

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || loading}
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: "#6772e5",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          fontWeight: "bold",
          fontSize: "16px",
          cursor: "pointer"
        }}
      >
        {loading ? "جاري الدفع..." : "ادفع الآن"}
      </button>

      {message && (
        <div style={{ marginTop: "15px", color: "red", textAlign: "center" }}>
          {message}
        </div>
      )}
    </form>
  );
};

export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(to right, #4e54c8, #8f94fb)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <CheckoutForm />
      </div>
    </Elements>
  );
}
