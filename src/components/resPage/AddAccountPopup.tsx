"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FaUser, FaCreditCard, FaCalendarAlt, FaLock } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";

const formSchema = z.object({
  userName: z.string().min(1, "User Name is required"),
  accountNumber: z
    .string()
    .min(12, "Account Number must be at least 12 digits"),
  validDate: z.string().min(5, "Valid Date is required (MM/YY)"),
  cvv: z.string().min(3, "CVV must be 3-4 digits"),
});

type FormData = z.infer<typeof formSchema>;

export function AddAccountPopup({ img }: { img: string }) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userName: "",
      accountNumber: "",
      validDate: "",
      cvv: "",
    },
  });

  function onSubmit(values: FormData) {
    console.log("Account Added:", values);
    // Here you can add logic to save the account or close the popup
    form.reset();
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="mt-6 w-full  cursor-pointer">
          <Image
            src={img}
            alt="malek"
            className="w-20 h-14 mr-5 "
            width={1000}
            height={1000}
          />
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-md p-6 bg-white rounded-lg shadow-lg">
        <DialogTitle className="text-2xl font-semibold text-gray-800 text-center mb-4">
          Add Account
        </DialogTitle>
        <div className="text-center mb-4">
          <div className="mt-4 flex justify-center">
            <div className="mt-2 w-[75%] h-[120px] object-cover bg-cover">
              <Image
                src={img} // Replace with QR code image
                alt="QR Code"
                width={1000}
                height={1000}
                className="w-full "
              />
            </div>
          </div>
          <h3 className="text-orange-500 mt-20 text-lg">
            Enter Information Account
          </h3>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* User Name */}
            <FormField
              control={form.control}
              name="userName"
              render={({ field }) => (
                <FormItem className="w-full text-left">
                  <FormLabel className="!text-black">User Name</FormLabel>
                  <div className="relative">
                    <FaUser className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                    <FormControl>
                      <Input
                        placeholder="Savanna Nguyen"
                        {...field}
                        className="-mt-1 pl-9"
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Account Number */}
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem className="w-full text-left">
                  <FormLabel className="!text-black">Account Number</FormLabel>
                  <div className="relative">
                    <FaCreditCard className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                    <FormControl>
                      <Input
                        placeholder="**** **** **** 1234"
                        {...field}
                        className="-mt-1 pl-9"
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Valid Date and CVV */}
            <div className="flex gap-4">
              <FormField
                control={form.control}
                name="validDate"
                render={({ field }) => (
                  <FormItem className="w-1/2 text-left">
                    <FormLabel className="!text-black">Valid Date</FormLabel>
                    <div className="relative">
                      <FaCalendarAlt className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          placeholder="MM/YY"
                          {...field}
                          className="-mt-1 pl-9"
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cvv"
                render={({ field }) => (
                  <FormItem className="w-1/2 text-left">
                    <FormLabel className="!text-black">CVV/CVC</FormLabel>
                    <div className="relative">
                      <FaLock className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                      <FormControl>
                        <Input
                          placeholder="123"
                          {...field}
                          className="-mt-1 pl-9"
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Save My Account Information */}
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="h-4 w-4" />
              <label className="text-sm text-gray-700">
                Save my account information
              </label>
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600"
            >
              Add Account
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
