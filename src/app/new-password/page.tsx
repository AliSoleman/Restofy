"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from 'motion/react';
import { useRouter, useSearchParams } from "next/navigation";

import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaLock, FaEye, FaEyeSlash, FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import Link from "next/link";

// Define schema for password validation
const formSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const NewPasswordPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  // Use the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Submit handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);

    console.log(values.password);
    console.log(email);
    
    try {
      const response = await fetch('http://localhost:3000/api/reset_PassWord', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email, 
          newPassword: values.password 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(data.message);
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/login?reset=success');
        }, 3000);
      } else {
        // Handle different error messages from API
        if (data.message && data.message.includes("matches the old password")) {
          setError("New password cannot be the same as your current password");
        } else {
          setError(data.error || data.message || "Failed to reset password");
        }
      }
    } catch {
      setError("An error occurred while resetting password");
    } finally {
      setIsLoading(false);
    }
  }

  // Password strength checker
  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    
    return strength;
  };

  const passwordStrength = getPasswordStrength(form.watch('password') || '');
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

  if (success) {
    return (
      <div className='relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]'>
        <div className='top-0 left-0 z-[2] absolute bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]'/>
        
        <div className='top-[50%] left-[50%] z-10 absolute bg-Fwhite shadow-2xl px-8 py-10 rounded-2xl w-[400px] text-center scale-[-1] translate-x-[-50%] translate-y-[-50%]'>
          <div className="mb-4 text-green-500 text-6xl">
            <FaCheckCircle className="mx-auto" />
          </div>
          <h1 className="mb-4 font-bold text-gray-800 text-2xl">Password Reset Successfully!</h1>
          <p className="mb-6 text-gray-600">
            Your password has been reset successfully. You will be redirected to the login page shortly.
          </p>
          <Link href="/login">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">
              Go to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className='max-md:h-[110vh] relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]'>
      
      <div className='max-md:h-[110vh] top-0 left-0 z-[2] absolute bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]'/>

      <div className='max-md:top-[80%] max-md:left-[9%] max-md:w-[350px] top-[60%] left-[5%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] text-white text-center scale-[-1] translate-x-[-0%] translate-y-[-60%]'>

      <h3 className='flex max-md:block justify-center items-center my-3 ml-0 w-full font-bold text-[38px] cursor-default'>
      Create new password for <motion.p initial={{scale:0}} whileInView={{scale:1}} transition={{duration:0.5 , type:'spring'}}  className='mx-2.5 text-Fbrown'> Resto<span className='text-Forange'>fy </span></motion.p>
        </h3>
        <p className='mb-5 ml-0 w-full font-semibold text-xl cursor-default'>
          Choose a strong password that you haven&apos;t used before.
        </p>
        
      </div>

      <div>
      <div className='max-md:top-[35%] max-md:right-[22%] max-md:w-[350px] top-[60%] right-[15%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-60%]'>
                  
          {/* Title */}
          <h1 className="font-semibold text-[27px] text-Forange text-center">New Password</h1>

          {/* Back to OTP */}
          <Link href={`/otp?email=${encodeURIComponent(email)}`} className="flex items-center gap-2 mt-3 mb-5 text-gray-600 hover:text-orange-500 text-sm transition-colors">
            <FaArrowLeft />
            Back to Verification
          </Link>
          
          {/* Error message */}
          {error && (
            <div className="bg-red-100 mb-4 p-3 border border-red-400 rounded text-red-700">
              {error}
            </div>
          )}
          
          <div className="mx-auto w-[85%]">
            {/* The Form */}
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
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="top-1/2 right-3 z-10 absolute p-1 text-gray-400 hover:text-gray-600 -translate-y-1/2 cursor-pointer"
                          tabIndex={-1}
                        >
                          {showPassword ? <FaEye /> : <FaEyeSlash />}
                        </button>
                      </div>
                      
                      {/* Password Strength Indicator */}
                      {field.value && (
                        <div className="space-y-1 mt-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((level) => (
                              <div
                                key={level}
                                className={`h-1 flex-1 rounded ${
                                  level <= passwordStrength 
                                    ? strengthColors[Math.min(passwordStrength - 1, 4)] 
                                    : 'bg-gray-200'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-gray-600 text-xs">
                            Strength: {strengthLabels[Math.min(passwordStrength - 1, 4)] || 'Very Weak'}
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
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="top-1/2 right-3 z-10 absolute p-1 text-gray-400 hover:text-gray-600 -translate-y-1/2 cursor-pointer"
                          tabIndex={-1}
                        >
                          {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                        </button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password Requirements */}
                <div className="bg-gray-50 p-3 rounded text-left">
                  <p className="mb-2 font-medium text-gray-700 text-sm">Password must contain:</p>
                  <ul className="space-y-1 text-gray-600 text-xs">
                    <li className={`flex items-center gap-2 ${form.watch('password')?.length >= 8 ? 'text-green-600' : ''}`}>
                      <span className="bg-gray-400 rounded-full w-1 h-1"></span>
                      At least 8 characters
                    </li>
                    <li className={`flex items-center gap-2 ${/[a-z]/.test(form.watch('password') || '') ? 'text-green-600' : ''}`}>
                      <span className="bg-gray-400 rounded-full w-1 h-1"></span>
                      One lowercase letter
                    </li>
                    <li className={`flex items-center gap-2 ${/[A-Z]/.test(form.watch('password') || '') ? 'text-green-600' : ''}`}>
                      <span className="bg-gray-400 rounded-full w-1 h-1"></span>
                      One uppercase letter
                    </li>
                    <li className={`flex items-center gap-2 ${/\d/.test(form.watch('password') || '') ? 'text-green-600' : ''}`}>
                      <span className="bg-gray-400 rounded-full w-1 h-1"></span>
                      One number
                    </li>
                  </ul>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 w-full text-white"
                  disabled={isLoading || passwordStrength < 3}
                >
                  {isLoading ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </Form>
          </div>

          {/* Back to Login */}
          <p className="mt-6 text-gray-600 text-sm text-center">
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

export default NewPasswordPage
