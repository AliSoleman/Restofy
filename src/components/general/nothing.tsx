/* eslint-disable @next/next/no-img-element */
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  userName: z.string().min(1, "User Name is required"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  zipCode: z.string().min(5, "Zip Code must be at least 5 digits"),
  paymentMethod: z.string().min(1, "Please select a payment method"),
});

type FormData = z.infer<typeof formSchema>;

export default function CheckoutPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    console.log("Checkout Data:", data);
    // Handle form submission (e.g., API call)
  };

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
    <div className="flex justify-center items-center bg-gray-50 p-4 min-h-screen">
      <div className="flex md:flex-row flex-col gap-6 w-full max-w-4xl">
        {/* Left Section - Checkout Form */}
        <div className="bg-white shadow-md p-6 rounded-lg w-full md:w-2/3">
          <h2 className="mb-4 font-semibold text-gray-800 text-2xl">Checkout</h2>
          
          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="mb-2 text-gray-500 text-sm">1. Contact Information</h3>
            <div className="gap-4 grid grid-cols-1 md:grid-cols-2">
              <div>
                <label className="block font-medium text-gray-700 text-sm">User Name</label>
                <input
                  type="text"
                  {...register("userName")}
                  className="block mt-1 p-2 border border-gray-300 rounded-md w-full"
                />
                {errors.userName && <p className="text-red-500 text-sm">{errors.userName.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-gray-700 text-sm">Phone Number</label>
                <input
                  type="tel"
                  {...register("phoneNumber")}
                  className="block mt-1 p-2 border border-gray-300 rounded-md w-full"
                />
                {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber.message}</p>}
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="mb-6 p-4 border-2 border-blue-200 rounded-md">
            <h3 className="mb-2 text-gray-500 text-sm">2. Delivery Information</h3>
            <div className="gap-4 grid grid-cols-1 md:grid-cols-3">
              <div>
                <label className="block font-medium text-gray-700 text-sm">City</label>
                <input
                  type="text"
                  {...register("city")}
                  className="block mt-1 p-2 border border-gray-300 rounded-md w-full"
                />
                {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-gray-700 text-sm">Address</label>
                <input
                  type="text"
                  {...register("address")}
                  className="block mt-1 p-2 border border-gray-300 rounded-md w-full"
                />
                {errors.address && <p className="text-red-500 text-sm">{errors.address.message}</p>}
              </div>
              <div>
                <label className="block font-medium text-gray-700 text-sm">Zip Code</label>
                <input
                  type="text"
                  {...register("zipCode")}
                  className="block mt-1 p-2 border border-gray-300 rounded-md w-full"
                />
                {errors.zipCode && <p className="text-red-500 text-sm">{errors.zipCode.message}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h3 className="mb-2 text-gray-500 text-sm">3. Payment Method</h3>
            <div className="gap-4 grid grid-cols-3">
              <div>
                <input
                  type="radio"
                  {...register("paymentMethod", { required: true })}
                  value="mtn"
                  className="mr-2"
                />
                <label className="text-sm">MTN</label>
              </div>
              <div>
                <input
                  type="radio"
                  {...register("paymentMethod", { required: true })}
                  value="other1"
                  className="mr-2"
                />
                <label className="text-sm">Other 1</label>
              </div>
              <div>
                <input
                  type="radio"
                  {...register("paymentMethod", { required: true })}
                  value="other2"
                  className="mr-2"
                />
                <label className="text-sm">Other 2</label>
              </div>
            </div>
            {errors.paymentMethod && <p className="text-red-500 text-sm">{errors.paymentMethod.message}</p>}
          </div>

          <button
            type="submit"
            onClick={handleSubmit(onSubmit)}
            className="bg-orange-500 hover:bg-orange-600 mt-6 p-2 rounded-md w-full text-white"
          >
            Payment
          </button>
        </div>

        {/* Right Section - Order Summary */}
        <div className="bg-white shadow-md p-6 rounded-lg w-full md:w-1/3">
          <h2 className="mb-4 font-semibold text-gray-800 text-2xl">Order</h2>
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src="https://via.placeholder.com/150"
                alt="Food"
                className="rounded-md"
              />
              <button className="top-0 right-0 absolute bg-gray-200 p-1 rounded-full">
                <span className="text-red-500">×</span>
              </button>
            </div>
            <div className="mt-2 text-center">
              <h3 className="font-medium text-lg">{order.itemName}</h3>
              <p>PRICE: ${order.price}</p>
              <div className="flex justify-center items-center mt-1">
                <span>COUNT:</span>
                <select className="ml-2 p-1 border rounded">
                  <option>2</option>
                  <option>1</option>
                  <option>3</option>
                </select>
              </div>
              <p className="font-bold">TOTAL: ${order.total}</p>
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <p>ORDER COUNT: {order.orderCount}</p>
            <p>DISCOUNT (20% OFF): ${order.discount}</p>
            <p>DELIVERY COST: ${order.deliveryCost}</p>
            <p>WAITING TIME FOR DELIVERY: {order.deliveryTime}</p>
            <p className="font-bold text-red-500">TOTAL: ${order.totalAmount}</p>
          </div>
          <button className="bg-orange-500 hover:bg-orange-600 mt-6 p-2 rounded-md w-full text-white">
            Payment
          </button>
        </div>
      </div>
    </div>
  );
}