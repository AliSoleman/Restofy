"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

import { FaLock, FaEnvelope, FaEye, FaEyeSlash } from "react-icons/fa";

// ---------------- Schema ----------------
const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  rememberMe: z.boolean().optional(),
});
type FormValues = z.infer<typeof formSchema>;

// ---------------- Page ----------------
export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredUser, setRegisteredUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Parse query params (requires Suspense in parent server component)
  useEffect(() => {
    if (searchParams.get("registered") === "true") setRegisteredUser(true);

    const err = searchParams.get("error");
    if (err) {
      setError(err === "CredentialsSignin" ? "Invalid email or password" : "An error occurred during login");
    }
  }, [searchParams]);

  // React Hook Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
    mode: "onSubmit",
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: values.email,
        password: values.password,
      });

      if (result?.error) {
        setError("Invalid email or password");
        return;
      }

      // Success
      router.push("/");
      router.refresh();
    } catch {
      setError("An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] max-md:h-screen scale-[-1]">
      <div className="z-[2] absolute inset-0 bg-[rgba(36,60,54,0.4)] w-screen h-full" />

      {/* Left overlay: heading */}
      <div className="top-1/2 max-md:top-[75%] left-[5%] max-md:left-[5%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] max-md:w-[350px] text-white text-center scale-[-1] -translate-y-1/2 translate-x-[-0%]">
        <h3 className="max-md:block flex justify-center items-center my-3 w-full font-bold text-[40px] cursor-default">
          Welcome back to{" "}
          <motion.p
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            viewport={{ once: true }}
            className="mx-2.5 text-Fbrown"
          >
            Resto<span className="text-Forange">fy</span>
          </motion.p>
          !
        </h3>
        <p className="w-full font-semibold text-xl cursor-default">
          Enter your data to log in to your account.
        </p>
      </div>

      {/* Right card: form */}
      <div className="top-1/2 max-md:top-[30%] right-[15%] max-md:right-[22%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-[350px] overflow-hidden text-center scale-[-1] -translate-y-1/2 translate-x-[15%]">
        <h1 className="font-semibold text-[27px] text-Forange text-center">Login</h1>

        {registeredUser && (
          <div className="bg-green-100 mb-4 p-3 border border-green-400 rounded text-green-700">
            Registration successful! Please login with your credentials.
          </div>
        )}

        {error && (
          <div className="bg-red-100 mb-4 p-3 border border-red-400 rounded text-red-700">
            {error}
          </div>
        )}

        <div className="mx-auto w-[75%]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="w-full text-left">
                    <FormLabel className="!text-black">Email</FormLabel>
                    <div className="relative">
                      <FaEnvelope className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          placeholder="example@mail.com"
                          {...field}
                          className="-mt-1 pl-9"
                          inputMode="email"
                          autoComplete="email"
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="w-full text-left">
                    <FormLabel className="!text-black">Password</FormLabel>
                    <div className="relative">
                      <FaLock className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••"
                          {...field}
                          className="-mt-1 px-9"
                          autoComplete="current-password"
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="top-1/2 right-3 absolute text-gray-400 hover:text-gray-600 -translate-y-1/2"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Remember + Forgot */}
              <div className="flex justify-between items-center w-full">
                <FormField
                  control={form.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <FormItem className="w-full text-left">
                      <div className="flex items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            className="w-3.5 h-3.5"
                            checked={!!field.value}
                            onCheckedChange={(checked) => field.onChange(!!checked)}
                          />
                        </FormControl>
                        <p className="text-sm leading-none">Remember Me</p>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="whitespace-nowrap">
                  <Link href="/forget-password">
                    <span className="text-orange-500 text-sm hover:underline">
                      Forget Password?
                    </span>
                  </Link>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 w-full text-white"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Log In"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-4 text-gray-600 text-sm text-center">
          Don&apos;t have an account yet?{" "}
          <Link href="/signup">
            <span className="text-orange-500 hover:underline">Sign Up</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
