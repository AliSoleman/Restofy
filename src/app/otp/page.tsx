/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaArrowLeft, FaShieldAlt } from "react-icons/fa";

// ---------- Schema ----------
const formSchema = z.object({
  otp1: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
  otp2: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
  otp3: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
  otp4: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
  otp5: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
  otp6: z.string().length(1, "Required").regex(/^\d$/, "0-9 only"),
});
type FormValues = z.infer<typeof formSchema>;

export default function OTPPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);

  // Refs for OTP inputs
  const inputRefs = Array.from({ length: 6 }, () =>
    useRef<HTMLInputElement>(null)
  );

  // RHF
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { otp1: "", otp2: "", otp3: "", otp4: "", otp5: "", otp6: "" },
    mode: "onSubmit",
  });

  const values = form.watch();
  const otpString = useMemo(
    () => Object.values(values).join(""),
    [values]
  );
  const hasSixDigits = otpString.length === 6 && /^\d{6}$/.test(otpString);

  // Focus first input on mount
  useEffect(() => {
    inputRefs[0].current?.focus();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // Helpers
  const setValueAt = (index: number, v: string) => {
    const name = `otp${index + 1}` as keyof FormValues;
    form.setValue(name, v, { shouldValidate: false, shouldDirty: true });
  };

  const handleChange = (index: number, raw: string) => {
    // allow only digits, keep last typed digit
    const v = raw.replace(/\D/g, "").slice(-1) || "";
    setValueAt(index, v);

    if (v && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const curr = `otp${index + 1}` as keyof FormValues;
    const currVal = form.getValues(curr);

    if (e.key === "Backspace") {
      if (currVal) {
        // clear current without moving if not empty
        setValueAt(index, "");
        e.preventDefault();
        return;
      }
      // move back if empty
      if (index > 0) {
        setValueAt(index - 1, "");
        inputRefs[index - 1].current?.focus();
        e.preventDefault();
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1].current?.focus();
      e.preventDefault();
    }
    if (e.key === "ArrowRight" && index < 5) {
      inputRefs[index + 1].current?.focus();
      e.preventDefault();
    }
    if (e.key === "Enter" && hasSixDigits) {
      form.handleSubmit(onSubmit)();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    for (let i = 0; i < 6; i++) {
      setValueAt(i, text[i] ?? "");
    }
    // focus last filled
    const lastIndex = Math.min(text.length, 6) - 1;
    if (lastIndex >= 0) inputRefs[lastIndex].current?.focus();
  };

  // Submit
  async function onSubmit(_: FormValues) {
    setIsLoading(true);
    setError(null);

    const otp = otpString;

    try {
      const res = await fetch("/api/verify_reset_code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.success) {
        router.push(`/new-password?email=${encodeURIComponent(email)}&code=${otp}`);
      } else {
        setError(data?.error || data?.Message || "Invalid verification code");
      }
    } catch {
      setError("An error occurred while verifying the code");
    } finally {
      setIsLoading(false);
    }
  }

  const handleResendCode = async () => {
    setResendLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/send_reset_code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setCountdown(60);
      else setError(data?.Message || data?.message || "Failed to resend code");
    } catch {
      setError("An error occurred while resending the code");
    } finally {
      setResendLoading(false);
    }
  };

  // Missing email guard
  if (!email) {
    return (
      <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]">
        <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]" />
        <div className="top-1/2 left-1/2 z-10 absolute bg-Fwhite shadow-2xl px-8 py-10 rounded-2xl w-[400px] text-center scale-[-1] -translate-x-1/2 -translate-y-1/2">
          <h1 className="mb-4 font-bold text-gray-800 text-2xl">Missing Email</h1>
          <p className="mb-6 text-gray-600">
            We couldn’t find your email in the link. Please restart the reset flow.
          </p>
          <Link href="/forget-password">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">Reset Password</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] max-md:h-screen scale-[-1]">
      <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)] max-md:h-screen" />

      {/* Left copy */}
      <div className="top-[60%] max-md:top-[80%] left-[5%] max-md:left-[9%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] max-md:w-[350px] text-white text-center scale-[-1] -translate-y-[-60%] translate-x-[-0%]">
        <h3 className="max-md:block flex justify-center items-center my-3 ml-0 w-full font-bold text-[38px] cursor-default">
          Verify your email for
          <motion.p
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            viewport={{ once: true }}
            className="mx-2.5 text-Fbrown"
          >
            Resto<span className="text-Forange">fy</span>
          </motion.p>
        </h3>
        <p className="ml-0 w-full font-semibold text-xl cursor-default">
          We&apos;ve sent a 6-digit verification code to your email address.
        </p>
      </div>

      {/* Right card */}
      <div className="top-[60%] max-md:top-[35%] right-[15%] max-md:right-[22%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-[350px] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-60%]">
        <h1 className="font-semibold text-[27px] text-Forange text-center">Enter Verification Code</h1>

        <Link
          href="/forget-password"
          className="flex items-center gap-2 mt-3 mb-5 text-gray-600 hover:text-orange-500 text-sm transition-colors"
        >
          <FaArrowLeft />
          Back to Forget Password
        </Link>

        <div className="flex items-center gap-2 bg-blue-50 mb-4 p-3 border border-blue-200 rounded text-blue-700">
          <FaShieldAlt />
          <span className="text-sm">Code sent to: {email}</span>
        </div>

        {error && (
          <div className="bg-red-100 mb-4 p-3 border border-red-400 rounded text-red-700">
            {error}
          </div>
        )}

        <div className="mx-auto w-[85%]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
              <div className="space-y-2">
                <FormLabel className="block !text-black text-left">Verification Code</FormLabel>

                <div className="flex justify-between gap-2">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <FormField
                      key={index}
                      control={form.control}
                      name={`otp${index + 1}` as keyof FormValues}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              ref={inputRefs[index]}
                              inputMode="numeric"
                              pattern="[0-9]*"
                              aria-label={`OTP digit ${index + 1}`}
                              placeholder="•"
                              type="text"
                              maxLength={1}
                              className="border-2 focus:border-orange-500 w-12 h-12 font-semibold text-lg text-center"
                              onChange={(e) => handleChange(index, e.target.value)}
                              onKeyDown={(e) => handleKeyDown(index, e)}
                              onPaste={handlePaste}
                              disabled={isLoading}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>

                {/* Group-level validation message */}
                {(!hasSixDigits || Object.keys(form.formState.errors).length > 0) && (
                  <p className="text-red-500 text-sm">Please enter the 6-digit code.</p>
                )}
              </div>

              <Button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 w-full text-white"
                disabled={isLoading || !hasSixDigits}
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Resend */}
        <div className="mt-6 text-center">
          {countdown > 0 ? (
            <p className="text-gray-600 text-sm">Resend code in {countdown}s</p>
          ) : (
            <button
              onClick={handleResendCode}
              disabled={resendLoading}
              className="disabled:opacity-50 text-orange-500 text-sm hover:underline"
            >
              {resendLoading ? "Sending..." : "Resend Code"}
            </button>
          )}
        </div>

        <p className="mt-4 text-gray-600 text-sm text-center">
          Remember your password?{" "}
          <Link href="/login">
            <span className="text-orange-500 hover:underline">Sign In</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
