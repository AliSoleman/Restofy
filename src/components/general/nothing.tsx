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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl">
        {/* Left Section - Checkout Form */}
        <div className="bg-white p-6 rounded-lg shadow-md w-full md:w-2/3">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Checkout</h2>
          
          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="text-gray-500 text-sm mb-2">1. Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">User Name</label>
                <input
                  type="text"
                  {...register("userName")}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                />
                {errors.userName && <p className="text-red-500 text-sm">{errors.userName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input
                  type="tel"
                  {...register("phoneNumber")}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                />
                {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber.message}</p>}
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="mb-6 border-2 border-blue-200 p-4 rounded-md">
            <h3 className="text-gray-500 text-sm mb-2">2. Delivery Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">City</label>
                <input
                  type="text"
                  {...register("city")}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                />
                {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <input
                  type="text"
                  {...register("address")}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                />
                {errors.address && <p className="text-red-500 text-sm">{errors.address.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Zip Code</label>
                <input
                  type="text"
                  {...register("zipCode")}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                />
                {errors.zipCode && <p className="text-red-500 text-sm">{errors.zipCode.message}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h3 className="text-gray-500 text-sm mb-2">3. Payment Method</h3>
            <div className="grid grid-cols-3 gap-4">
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
            className="mt-6 w-full bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600"
          >
            Payment
          </button>
        </div>

        {/* Right Section - Order Summary */}
        <div className="bg-white p-6 rounded-lg shadow-md w-full md:w-1/3">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Order</h2>
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src="https://via.placeholder.com/150"
                alt="Food"
                className="rounded-md"
              />
              <button className="absolute top-0 right-0 bg-gray-200 rounded-full p-1">
                <span className="text-red-500">×</span>
              </button>
            </div>
            <div className="text-center mt-2">
              <h3 className="text-lg font-medium">{order.itemName}</h3>
              <p>PRICE: ${order.price}</p>
              <div className="flex items-center justify-center mt-1">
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
          <div className="mt-4 space-y-2">
            <p>ORDER COUNT: {order.orderCount}</p>
            <p>DISCOUNT (20% OFF): ${order.discount}</p>
            <p>DELIVERY COST: ${order.deliveryCost}</p>
            <p>WAITING TIME FOR DELIVERY: {order.deliveryTime}</p>
            <p className="font-bold text-red-500">TOTAL: ${order.totalAmount}</p>
          </div>
          <button className="mt-6 w-full bg-orange-500 text-white p-2 rounded-md hover:bg-orange-600">
            Payment
          </button>
        </div>
      </div>
    </div>
  );
}