"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FaPhoneAlt, FaUserAlt } from "react-icons/fa";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import spf4 from "../../../../public/resources/spf4.webp";
import { AddAccountPopup } from "@/components/resPage/AddAccountPopup";

const formSchema = z.object({
  userName: z.string().min(1, "User Name is required"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  zipCode: z.string().min(5, "Zip Code must be at least 5 digits"),
  paymentMethod: z.string().min(1, "Please select a payment method"),
});

export default function CheckoutPage() {
  // 2) Use the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userName: "",
      phoneNumber: "",
      city: "",
      address: "",
      zipCode: "",
      paymentMethod: "",
    },
  });

  // 3) Submit handler
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
  }

  // Mock order data (can be fetched from an API)
  const order = {
    itemName: "Food-name",
    price: 20,
    count: 2,
    total: 40,
    orderCount: 3,
    discount: -5,
    deliveryCost: 2,
    totalAmount: 35,
    deliveryTime: "20m - 30m",
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row gap-6 w-full pl-[156px]">
        {/* Left Section - Checkout Form */}
        <div className="bg-white p-6 rounded-lg shadow-md w-[745px] h-[477px]  ">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Checkout
          </h2>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <h3 className="text-gray-500 text-sm mb-2">
                1. Contact Information
              </h3>
              <div className="flex gap-4">
                {/* Username */}
                <FormField
                  control={form.control}
                  name="userName"
                  render={({ field }) => (
                    <FormItem className="w-full text-left">
                      <FormLabel className="!text-black">Email</FormLabel>
                      <div className="relative">
                        <FaUserAlt className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                        <FormControl>
                          <Input
                            required
                            placeholder="JohnDoe@gmail.com"
                            {...field}
                            className="-mt-1 pl-9"
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Phone Number */}
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem className="w-full text-left">
                      <FormLabel className="!text-black">
                        Phone Number
                      </FormLabel>
                      <div className="relative">
                        <FaPhoneAlt className="top-1/2 left-3 absolute text-gray-400 -translate-y-1/2" />
                        <FormControl>
                          <Input
                            placeholder="123-456-7890"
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

              {/* Delivery Information */}
              <h3 className="text-gray-500 text-sm mb-2">
                2. Delivery Information
              </h3>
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
                            value={field.value} // ربط القيمة الحالية
                          >
                            <SelectTrigger className="-mt-1 pl-9 pr-4 border rounded-md w-full">
                              <SelectValue placeholder="Select a city" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cairo">Cairo</SelectItem>
                              <SelectItem value="alexandria">
                                Alexandria
                              </SelectItem>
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
                      <FormLabel className="!text-black ml-1">
                        Address
                      </FormLabel>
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
                      <FormLabel className="!text-black ml-1">
                        Zip Code
                      </FormLabel>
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

              {/*  payment Methods */}
              <h3 className="text-gray-500 text-sm mb-2">3. Payment Method</h3>
              <div className="flex gap-4">
                {/* Username */}
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem className="w-full text-left">
                      <div className="relative">
                        <FormControl>
                          <div className="flex">
                            {/* <div   className=" gap-10 "  {...field} >
                              <AddAccountPopup img="/resources/mtn.png" />
                            </div>
                            <div   className=" gap-10 "   {...field} >
                              <AddAccountPopup img="/resources/syriatel.png" />
                            </div> */}
                            <div className=" gap-10 " {...field}>
                              <AddAccountPopup img="/resources/albaraka.png" />
                            </div>  
                          </div>
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </div>

        {/* Right Section - Order Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md w-[337px]">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Order</h2>
          <div className="flex flex-col items-center">
            <div className="relative">
              <Image
                src={spf4}
                width={1000}
                height={1000}
                alt="Food"
                className="rounded-md"
              />
              <button className="absolute top-2 right-5 bg-white rounded-full px-1 ">
                <span className="text-red-500">×</span>
              </button>
            </div>
            <div className="text-center my-2 w-full">
              <h3 className="text-lg font-medium flex items-start w-full">
                {order.itemName}
              </h3>
              <div className="flex items-start my-3 w-full">
                <p className=" w-1/2 flex">PRICE: ${order.price}</p>
                <div className="w-1/2 flex">
                  <span>COUNT:</span>
                  <select className="ml-2 p-1 border rounded">
                    <option>2</option>
                    <option>1</option>
                    <option>3</option>
                  </select>
                </div>
              </div>
              <p className="font-bold justify-start flex text-xl">
                TOTAL:{" "}
                <span className="text-red-600 ml-2"> ${order.total}</span>
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <p>ORDER COUNT: {order.orderCount}</p>
            <p>DISCOUNT (20% OFF): ${order.discount}</p>
            <p>DELIVERY COST: ${order.deliveryCost}</p>
            <p>WAITING TIME FOR DELIVERY: {order.deliveryTime}</p>
            <p className="font-bold text-red-500">
              TOTAL: ${order.totalAmount}
            </p>
          </div>

          <button className="mt-6 w-full bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600">
            Payment
          </button>
        </div>
      </div>
    </div>
  );
}
