"use client";
import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from 'motion/react';
import { useRouter, useSearchParams } from "next/navigation";

import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaArrowLeft, FaShieldAlt } from "react-icons/fa";
import Link from "next/link";

// Define schema for OTP validation
const formSchema = z.object({
  otp1: z.string().length(1, "Required"),
  otp2: z.string().length(1, "Required"),
  otp3: z.string().length(1, "Required"),
  otp4: z.string().length(1, "Required"),
  otp5: z.string().length(1, "Required"),
  otp6: z.string().length(1, "Required"),
});

const OTPPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  
  // Refs for OTP inputs
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Use the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      otp1: "",
      otp2: "",
      otp3: "",
      otp4: "",
      otp5: "",
      otp6: "",
    },
  });

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Handle OTP input
  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple characters
    
    const fieldName = `otp${index + 1}` as keyof z.infer<typeof formSchema>;
    form.setValue(fieldName, value);
    
    // Move to next input if value is entered
    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !form.getValues(`otp${index + 1}` as keyof z.infer<typeof formSchema>) && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  // Submit handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    
    const otp = Object.values(values).join('');

    console.log(otp);
    
    try {
      const response = await fetch('http://localhost:3000/api/verify_reset_code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Redirect to new password page
        router.push(`/new-password?email=${encodeURIComponent(email)}&code=${otp}`);
      } else {
        setError(data.error || data.Message || "Invalid verification code");
      }
    } catch {
      setError("An error occurred while verifying the code");
    } finally {
      setIsLoading(false);
    }
  }

  // Resend code
  const handleResendCode = async () => {
    setResendLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:3000/api/send_reset_code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setCountdown(60);
        console.log(data.Message);
      } else {
        setError(data.Message || data.message || "Failed to resend code");
      }
    } catch {
      setError("An error occurred while resending the code");
    } finally {
      setResendLoading(false);
    }
  };
  
  return (
    <div className='max-md:h-screen relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]'>
      
      <div className='max-md:h-screen top-0 left-0 z-[2] absolute bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]'/>

      <div className='max-md:top-[80%] max-md:left-[9%] max-md:w-[350px] top-[60%] left-[5%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] text-white text-center scale-[-1] translate-x-[-0%] translate-y-[-60%]'>

      <h3 className='flex max-md:block justify-center items-center my-3 ml-0 w-full font-bold text-[38px] cursor-default'>
      Verify your email for
          <motion.p initial={{scale:0}} whileInView={{scale:1}} transition={{duration:0.5 , type:'spring'}}  className='mx-2.5 text-Fbrown'> Resto<span className='text-Forange'>fy </span></motion.p>
        </h3>
        <p className='mb-5 ml-0 w-full font-semibold text-xl cursor-default'>
          We&apos;ve sent a 6-digit verification code to your email address.
        </p>
        
      </div>

      <div>
      <div className='max-md:top-[35%] max-md:right-[22%] max-md:w-[350px] top-[60%] right-[15%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-60%]'>
                  
          {/* Title */}
          <h1 className="font-semibold text-[27px] text-Forange text-center">Enter Verification Code</h1>

          {/* Back to Forget Password */}
          <Link href="/forget-password" className="flex items-center gap-2 mt-3 mb-5 text-gray-600 hover:text-orange-500 text-sm transition-colors">
            <FaArrowLeft />
            Back to Forget Password
          </Link>

          {/* Email info */}
          <div className="flex items-center gap-2 bg-blue-50 mb-4 p-3 border border-blue-200 rounded text-blue-700">
            <FaShieldAlt />
            <span className="text-sm">Code sent to: {email}</span>
          </div>
          
          {/* Error message */}
          {error && (
            <div className="bg-red-100 mb-4 p-3 border border-red-400 rounded text-red-700">
              {error}
            </div>
          )}
          
          <div className="mx-auto w-[85%]">
            {/* The Form */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* OTP Inputs */}
                <div className="space-y-2">
                  <FormLabel className="block !text-black text-left">Verification Code</FormLabel>
                  <div className="flex justify-between gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <FormField
                        key={index}
                        control={form.control}
                        name={`otp${index + 1}` as keyof z.infer<typeof formSchema>}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                {...field}
                                ref={inputRefs[index]}
                                type="text"
                                maxLength={1}
                                className="border-2 focus:border-orange-500 w-12 h-12 font-semibold text-lg text-center"
                                onChange={(e) => handleOTPChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                disabled={isLoading}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  {/* Show validation errors */}
                  {Object.values(form.formState.errors).some(error => error) && (
                    <p className="text-red-500 text-sm">Please fill in all digits</p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 w-full text-white"
                  disabled={isLoading}
                >
                  {isLoading ? "Verifying..." : "Verify Code"}
                </Button>
              </form>
            </Form>
          </div>

          {/* Resend Code */}
          <div className="mt-6 text-center">
            {countdown > 0 ? (
              <p className="text-gray-600 text-sm">
                Resend code in {countdown}s
              </p>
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

          {/* Back to Login */}
          <p className="mt-4 text-gray-600 text-sm text-center">
            Remember your password?{" "}
            <Link href="/login">
              <span className="text-orange-500 hover:underline">Sign In</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default OTPPage
