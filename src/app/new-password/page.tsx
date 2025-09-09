"use client";

import React, { useMemo, useState, useEffect } from "react";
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
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaLock, FaEye, FaEyeSlash, FaArrowLeft, FaCheckCircle } from "react-icons/fa";

// ---------------- Schema ----------------
const formSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof formSchema>;

// ---------------- Component ----------------
export default function NewPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);

  // RHF
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onSubmit",
  });

  // Password strength helpers
  const getPasswordStrength = (password: string) => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[a-z]/.test(password)) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^a-zA-Z\d]/.test(password)) s++;
    return s; // 0..5
  };

  const password = form.watch("password") || "";
  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);
  const strengthLabels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-blue-500", "bg-green-500"];

  // Success redirect countdown
  useEffect(() => {
    if (!success) return;
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [success]);

  useEffect(() => {
    if (success && countdown === 0) {
      router.push("/login?reset=success");
      router.refresh();
    }
  }, [success, countdown, router]);

  // Submit
  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setError(null);

    try {
      // NOTE: Ensure your API route matches this path (consider `/api/reset-password`)
      const res = await fetch("/api/reset_PassWord", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: values.password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.message?.includes("matches the old password")) {
          setError("New password cannot be the same as your current password");
        } else {
          setError(data?.error || data?.message || "Failed to reset password");
        }
        return;
      }

      setSuccess(true);
    } catch {
      setError("An error occurred while resetting password");
    } finally {
      setIsLoading(false);
    }
  }

  // Missing email in query
  if (!email && !success) {
    return (
      <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]">
        <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]" />
        <div className="top-1/2 left-1/2 z-10 absolute bg-Fwhite shadow-2xl px-8 py-10 rounded-2xl w-[400px] text-center scale-[-1] -translate-x-1/2 -translate-y-1/2">
          <h1 className="mb-4 font-bold text-gray-800 text-2xl">Missing Email</h1>
          <p className="mb-6 text-gray-600">
            We couldn’t find your email in the link. Please restart the reset password flow.
          </p>
          <Link href="/forget-password">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">Reset Password</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Success UI
  if (success) {
    return (
      <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]">
        <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]" />
        <div className="top-1/2 left-1/2 z-10 absolute bg-Fwhite shadow-2xl px-8 py-10 rounded-2xl w-[400px] text-center scale-[-1] -translate-x-1/2 -translate-y-1/2">
          <div className="mb-4 text-green-500 text-6xl">
            <FaCheckCircle className="mx-auto" />
          </div>
          <h1 className="mb-2 font-bold text-gray-800 text-2xl">Password Reset Successfully!</h1>
          <p className="mb-6 text-gray-600">
            You will be redirected to the login page in {countdown}s.
          </p>
          <Link href="/login">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Main UI
  return (
    <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] max-md:h-[110vh] scale-[-1]">
      <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)] max-md:h-[110vh]" />

      {/* Left message */}
      <div className="top-[60%] max-md:top-[80%] left-[5%] max-md:left-[9%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] max-md:w-[350px] text-white text-center scale-[-1] -translate-x-[0%] -translate-y-[-60%]">
        <h3 className="max-md:block flex justify-center items-center my-3 ml-0 w-full font-bold text-[38px] cursor-default">
          Create new password for{" "}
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
          Choose a strong password that you haven&apos;t used before.
        </p>
      </div>

      {/* Right card */}
      <div className="top-[60%] max-md:top-[35%] right-[15%] max-md:right-[22%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-[350px] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-60%]">
        <h1 className="font-semibold text-[27px] text-Forange text-center">New Password</h1>

        <Link
          href={`/otp?email=${encodeURIComponent(email)}`}
          className="flex items-center gap-2 mt-3 mb-5 text-gray-600 hover:text-orange-500 text-sm transition-colors"
        >
          <FaArrowLeft />
          Back to Verification
        </Link>

        {error && (
          <div className="bg-red-100 mb-4 p-3 border border-red-400 rounded text-red-700">
            {error}
          </div>
        )}

        <div className="mx-auto w-[85%]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* New Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="w-full text-left">
                    <FormLabel className="!text-black">New Password</FormLabel>
                    <div className="relative">
                      <FaLock className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter new password"
                          {...field}
                          className="-mt-1 pr-10 pl-9"
                          disabled={isLoading}
                          autoComplete="new-password"
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="top-1/2 right-3 z-10 absolute p-1 text-gray-400 hover:text-gray-600 -translate-y-1/2 cursor-pointer"
                        tabIndex={-1}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    </div>

                    {/* Password Strength */}
                    {field.value && (
                      <div className="space-y-1 mt-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <div
                              key={lvl}
                              className={`h-1 flex-1 rounded ${
                                lvl <= passwordStrength
                                  ? strengthColors[Math.min(passwordStrength - 1, 4)]
                                  : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-gray-600 text-xs">
                          Strength: {strengthLabels[Math.max(0, Math.min(passwordStrength - 1, 4))]}
                        </p>
                      </div>
                    )}

                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Confirm Password */}
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="w-full text-left">
                    <FormLabel className="!text-black">Confirm Password</FormLabel>
                    <div className="relative">
                      <FaLock className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm new password"
                          {...field}
                          className="-mt-1 pr-10 pl-9"
                          disabled={isLoading}
                          autoComplete="new-password"
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((s) => !s)}
                        className="top-1/2 right-3 z-10 absolute p-1 text-gray-400 hover:text-gray-600 -translate-y-1/2 cursor-pointer"
                        tabIndex={-1}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Requirements */}
              <div className="bg-gray-50 p-3 rounded text-left">
                <p className="mb-2 font-medium text-gray-700 text-sm">Password must contain:</p>
                <ul className="space-y-1 text-gray-600 text-xs">
                  <li className={`flex items-center gap-2 ${password.length >= 8 ? "text-green-600" : ""}`}>
                    <span className="bg-gray-400 rounded-full w-1 h-1" />
                    At least 8 characters
                  </li>
                  <li className={`flex items-center gap-2 ${/[a-z]/.test(password) ? "text-green-600" : ""}`}>
                    <span className="bg-gray-400 rounded-full w-1 h-1" />
                    One lowercase letter
                  </li>
                  <li className={`flex items-center gap-2 ${/[A-Z]/.test(password) ? "text-green-600" : ""}`}>
                    <span className="bg-gray-400 rounded-full w-1 h-1" />
                    One uppercase letter
                  </li>
                  <li className={`flex items-center gap-2 ${/\d/.test(password) ? "text-green-600" : ""}`}>
                    <span className="bg-gray-400 rounded-full w-1 h-1" />
                    One number
                  </li>
                </ul>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 w-full text-white"
                disabled={isLoading || passwordStrength < 3 || !email}
              >
                {isLoading ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-6 text-gray-600 text-sm text-center">
          Remember your password?{" "}
          <Link href="/login">
            <span className="text-orange-500 hover:underline">Sign In</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
