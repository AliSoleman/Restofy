"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from 'motion/react';

import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox"; // If you have a Checkbox component
import { FcGoogle } from "react-icons/fc";
import { FaFacebookSquare, FaApple, FaLock, FaEnvelope ,FaEye, FaEyeSlash } from "react-icons/fa";
import Link from "next/link";

// 1) Define your schema
const formSchema = z
  .object({
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    rememberMe: z.boolean().optional()
  })
  

const Page = () => {

  const [showPassword, setShowPassword] = useState(false);

  // 2) Use the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // 3) Submit handler
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
  }
  return (
    <div className='relative bg-[url(/resources/loginPic1.webp)] bg-cover bg-center w-screen h-[calc(100vh-70px)] scale-[-1]'>
      
      <div className='top-0 left-0 z-[2] absolute bg-[rgba(36,60,54,0.4)] w-screen h-[calc(100vh-70px)]'/>

      <div className='top-[50%] left-[5%] z-[3] isolate absolute bg-white/15 backdrop-blur-sm p-8 rounded-xl ring-1 ring-black/5 w-[45%] text-white text-center scale-[-1] translate-x-[-0%] translate-y-[-50%]'>

        <h3 className='flex justify-center items-center my-3 ml-0 w-full font-bold text-[40px] cursor-default'>Welcome back to <motion.p initial={{scale:0}} whileInView={{scale:1}} transition={{duration:0.5 , type:'spring'}} viewport={{once:true}} className='mx-2.5 text-Fbrown'> Resto<span className='text-Forange'>fy </span></motion.p> !</h3>
        <p className='mb-5 ml-0 w-full font-semibold text-xl cursor-default'> Enter your data to log in to your account.</p>
        
      </div>

      <div>

        <div className='top-[50%] right-[15%] z-10 absolute bg-Fwhite shadow-2xl px-5 py-7 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] overflow-hidden text-center scale-[-1] translate-x-[15%] translate-y-[-50%]'>
                  
          {/* Title */}
          <h1 className="font-semibold text-[27px] text-Forange text-center">Login</h1>

          {/* Social Icons */}
          <div className="flex justify-between mx-auto mt-5 mb-2 w-[30%] text-3xl">
            <a
              href="#"
              className="flex flex-col items-center hover:scale-110 transition-transform"
            >
              <FcGoogle />
            </a>
            <a
              href="#"
              className="flex flex-col items-center text-[#1a78f3] hover:scale-110 transition-transform"
            >
              <FaFacebookSquare />
            </a>
            <a
              href="#"
              className="flex flex-col items-center text-black hover:scale-110 transition-transform"
            >
              <FaApple />
            </a>
          </div>  
          <div className="mx-auto w-[75%]">
          {/* The Form */}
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
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="top-1/2 right-3 absolute text-gray-400 hover:text-gray-600 -translate-y-1/2"
                      >
                        {showPassword ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-between items-center w-full">
              {/* Terms & Conditions */}
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="w-full text-left" >
                    <div className="flex items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          className="w-3.5 h-3.5"
                          checked={field.value}
                          onCheckedChange={(checked) => field.onChange(!!checked)}
                        />
                      </FormControl>
                      <p className="text-sm leading-none">
                        Remember Me
                      </p>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="min-w-1/2 break-keep whitespace-nowrap">

                <Link href={'forget-password'}>
                  <span className="text-orange-500 text-sm hover:underline">Forget Password ?</span>
                </Link>

              </div>

              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 w-full text-white"
              >
                LogIn
              </Button>
            </form>
          </Form>
          </div>        
          {/* Already have an account? */}
          <p className="mt-4 text-gray-600 text-sm text-center">
            Don&apos;t have an account yet?{" "}
            <Link href={'signup'}>
              <span className="text-orange-500 hover:underline">Sign Up</span>
            </Link>
          </p>
        </div>
      </div>


    </div>
  )
}

export default Page