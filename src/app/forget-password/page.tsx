"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from 'motion/react';
import { useRouter } from "next/navigation";

import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FaEnvelope, FaArrowLeft } from "react-icons/fa";
import Link from "next/link";

// Define schema for email validation
const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

const ForgetPasswordPage = () => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Use the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // Submit handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:3000/api/send_reset_code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: values.email }),
      });

      const data = await response.json();
      
      if (response.ok) {
        console.log(data.Message);
        setSuccess(true);
        // Redirect to OTP page after 2 seconds
        setTimeout(() => {
          router.push(`/otp?email=${encodeURIComponent(values.email)}`);
        }, 2000);
      } else {
        setError(data.Message || data.message || "Failed to send reset code");
      }
    } catch  {
      setError("An error occurred while sending the reset code");
    } finally {
      setIsLoading(false);
    }
  }
  
  return (
    <div className='max-md:h-screen relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]'>
      
      <div className='max-md:h-screen top-0 left-0 z-[2] absolute bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]'/>

      <div className='max-md:top-[80%] max-md:left-[9%] max-md:w-[350px] top-[60%] left-[5%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] text-white text-center scale-[-1] translate-x-[-0%] translate-y-[-60%]'>

        <h3 className='flex max-md:block justify-center items-center my-3 ml-0 w-full font-bold text-[38px] cursor-default'>
          Forgot your password for <motion.p initial={{scale:0}} whileInView={{scale:1}} transition={{duration:0.5 , type:'spring'}} viewport={{once:true}} className='mx-2.5 text-Fbrown'> Resto<span className='text-Forange'>fy </span></motion.p> ?
        </h3>
        <p className='mb-5 ml-0 w-full font-semibold text-xl cursor-default'>
          Don&apos;t worry! Enter your email and we will send you a reset code.
        </p>
        
      </div>

      <div>
      <div className='max-md:top-[35%] max-md:right-[22%] max-md:w-[350px] top-[60%] right-[15%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-60%]'>
                  
          {/* Title */}
          <h1 className="font-semibold text-[27px] text-Forange text-center">Forget Password</h1>

          {/* Back to Login */}
          <Link href="/login" className="flex items-center gap-2 mt-3 mb-5 text-gray-600 text-sm hover:text-orange-500 transition-colors">
            <FaArrowLeft />
            Back to Login
          </Link>
          
          {/* Success message */}
          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              Reset code sent successfully! Redirecting to verification page...
            </div>
          )}
          
          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          <div className="mx-auto w-[75%]">
            {/* The Form */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="w-full text-left">
                      <FormLabel className="!text-black">Email Address</FormLabel>
                      <div className="relative">
                        <FaEnvelope className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                        <FormControl>
                          <Input
                            placeholder="Enter your email address"
                            {...field}
                            className="-mt-1 pl-9"
                            disabled={isLoading || success}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 w-full text-white"
                  disabled={isLoading || success}
                >
                  {isLoading ? "Sending..." : success ? "Code Sent!" : "Send Reset Code"}
                </Button>
              </form>
            </Form>
          </div>

          {/* Already have an account? */}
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

export default ForgetPasswordPage
