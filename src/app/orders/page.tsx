"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Order, OrdersResponse, OrderSnack } from "@/types/restypes";
import {
  Package,
  Star,
  Users,
  Calendar,
  TrendingUp,
  ShoppingBag,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Loader from "@/components/general/Loader";

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { data: session, status } = useSession();
  const username = session?.user?.name;
  useEffect(() => {
    if (status === "authenticated" && username) {
      fetchOrders();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, username]);

  const fetchOrders = async () => {
    if (!username) {
      setError("Username not available");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log("username", username);
      const response = await fetch(
        `/api/user/${encodeURIComponent(username)}/order`
      );
      console.log("response", response);
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      const data: OrdersResponse = await response.json();
      setOrders(data.orders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const calculateTotalOrder = (snacks: OrderSnack[]) => {
    return snacks.reduce((total, snack) => total + snack.PriceItem, 0);
  };

  // Session loading UI
  if (status === "loading") {
    return (
      <div className="p-6">
            <div className="flex justify-center items-center mb-6">
              <div>
                <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
                  Loading...
                </h1>
              </div>
            </div>
            <div className="flex justify-center items-center h-64">
              <Loader />
            </div>
        </div>
    );
  }

  // Not signed in
  if (status === "unauthenticated" || !username) {
    return (
      <div className="flex justify-center items-center bg-gradient-to-br from-orange-50 to-red-50 min-h-screen">
        <Card className="mx-auto max-w-md text-center">
          <CardContent className="pt-6">
            <div className="mb-4 text-orange-500 text-6xl">🔒</div>
            <h3 className="mb-2 font-semibold text-orange-700 text-xl">
              Authentication Required
            </h3>
            <p className="mb-4 text-gray-600">
              Please sign in to view your orders.
            </p>
            <Link
              href="/login"
              className="inline-block bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-lg text-white transition-colors"
            >
              Sign In
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
            <div className="flex justify-center items-center mb-6">
              <div>
                <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
                  Loading orders...
                </h1>
              </div>
            </div>
            <div className="flex justify-center items-center h-64">
              <Loader />
            </div>
        </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <Card className="mx-auto max-w-md text-center">
          <CardContent className="pt-6">
            <div className="mb-4 text-red-500 text-6xl">⚠️</div>
            <h3 className="mb-2 font-semibold text-red-700 text-xl">
              An Error Occurred
            </h3>
            <p className="mb-4 text-gray-600">{error}</p>
            <button
              onClick={fetchOrders}
              className="bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-lg text-white transition-colors"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 min-h-screen">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 font-bold text-gray-800 text-4xl md:text-5xl">
            🍽️ My Orders
          </h1>
          <p className="mb-6 text-gray-600 text-xl">
            Track all your orders and monitor delivery status
          </p>

          {/* Stats Cards */}
          <div className="gap-4 grid grid-cols-1 md:grid-cols-4 mb-8">
            <div className="hover:scale-105 transition-transform duration-300 transform">
              <Card className="bg-gradient-to-r from-orange-400 to-red-400 text-white">
                <CardContent className="p-4 text-center">
                  <ShoppingBag className="mx-auto mb-2 w-8 h-8" />
                  <div className="font-bold text-2xl">{orders.length}</div>
                  <div className="opacity-90 text-sm">Total Orders</div>
                </CardContent>
              </Card>
            </div>

            <div className="hover:scale-105 transition-transform duration-300 transform">
              <Card className="bg-gradient-to-r from-blue-400 to-purple-400 text-white">
                <CardContent className="p-4 text-center">
                  <Package className="mx-auto mb-2 w-8 h-8" />
                  <div className="font-bold text-2xl">
                    {orders.reduce(
                      (total, order) => total + order.snacks.length,
                      0
                    )}
                  </div>
                  <div className="opacity-90 text-sm">Total Products</div>
                </CardContent>
              </Card>
            </div>

            <div className="hover:scale-105 transition-transform duration-300 transform">
              <Card className="bg-gradient-to-r from-green-400 to-teal-400 text-white">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="mx-auto mb-2 w-8 h-8" />
                  <div className="font-bold text-2xl">
                    {orders
                      .reduce(
                        (total, order) =>
                          total + calculateTotalOrder(order.snacks),
                        0
                      )
                      .toFixed(2)}
                  </div>
                  <div className="opacity-90 text-sm">Total Spending</div>
                </CardContent>
              </Card>
            </div>

            <div className="hover:scale-105 transition-transform duration-300 transform">
              <Card className="bg-gradient-to-r from-purple-400 to-pink-400 text-white">
                <CardContent className="p-4 text-center">
                  <Star className="mx-auto mb-2 w-8 h-8" />
                  <div className="font-bold text-2xl">
                    {orders.length > 0
                      ? (
                          orders.reduce(
                            (total, order) =>
                              total +
                              order.snacks.reduce(
                                (sum, snack) => sum + snack.rate,
                                0
                              ),
                            0
                          ) /
                          orders.reduce(
                            (total, order) => total + order.snacks.length,
                            0
                          )
                        ).toFixed(1)
                      : "0"}
                  </div>
                  <div className="opacity-90 text-sm">Average Rating</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="w-full hover:scale-[1.02] transition-all duration-300 transform"
            >
              <Card className="bg-white/80 hover:shadow-2xl backdrop-blur-sm border-0 overflow-hidden transition-all duration-300">
                <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  <div className="flex md:flex-row flex-col md:justify-between md:items-center">
                    <div className="flex items-center space-x-4 space-x-reverse">
                      <div className="bg-white/20 p-2 rounded-full">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">
                          Order #{order._id.slice(-6)}
                        </CardTitle>
                        <div className="flex items-center space-x-2 space-x-reverse opacity-90 text-sm">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
                    <div className="bg-orange-50 p-4 rounded-lg text-center">
                      <div className="font-bold text-orange-600 text-2xl">
                        {order.snacks.length}
                      </div>
                      <div className="text-gray-600 text-sm">
                        Products Count
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="font-bold text-green-600 text-2xl">
                        {calculateTotalOrder(order.snacks).toFixed(2)} USD
                      </div>
                      <div className="text-gray-600 text-sm">Order Total</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg text-center">
                      <div className="font-bold text-blue-600 text-2xl">
                        {order.snacks.reduce(
                          (total, snack) => total + snack.count,
                          0
                        )}
                      </div>
                      <div className="text-gray-600 text-sm">
                        Total Quantity
                      </div>
                    </div>
                  </div>

                  {/* Snacks Grid */}
                  <div className="gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                    {order.snacks.map((snack) => (
                      <div
                        key={snack._id}
                        className="bg-gradient-to-br from-white to-gray-50 hover:shadow-lg p-4 border border-gray-100 rounded-xl hover:scale-105 transition-all duration-300 transform"
                      >
                        <div className="relative mb-3">
                          <Image
                            width={100}
                            loading="lazy"
                            height={100}
                            src={snack.img}
                            alt={snack.snack}
                            className="rounded-lg w-full h-32 object-cover"
                          />
                          {snack.discount > 0 && (
                            <div className="top-2 right-2 absolute bg-red-500 px-2 py-1 rounded-full font-bold text-white text-xs">
                              -{snack.discount}%
                            </div>
                          )}
                        </div>

                        <h4 className="mb-2 font-semibold text-gray-800 text-lg">
                          {snack.snack}
                        </h4>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 text-sm">
                              Price:
                            </span>
                            <span className="font-semibold text-gray-800">
                              {snack.price} USD
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 text-sm">
                              Quantity:
                            </span>
                            <span className="font-semibold text-orange-600">
                              {snack.count}
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 text-sm">
                              Total Price:
                            </span>
                            <span className="font-semibold text-green-600">
                              {snack.PriceItem.toFixed(2)} USD
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-1 space-x-reverse">
                              <Star className="fill-current w-4 h-4 text-yellow-500" />
                              <span className="text-gray-600 text-sm">
                                {snack.rate}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1 space-x-reverse">
                              <Users className="w-4 h-4 text-blue-500" />
                              <span className="text-gray-600 text-sm">
                                {snack.clients}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {orders.length === 0 && !loading && (
          <div className="py-16 text-center">
            <div className="mb-6 text-8xl">🛒</div>
            <h3 className="mb-4 font-semibold text-gray-700 text-2xl">
              No Orders Yet
            </h3>
            <p className="mb-6 text-gray-500">
              Start shopping and discover amazing restaurants!
            </p>
            <Button
              variant={"default"}
              className="bg-Forange hover:bg-Fbrown m-3 px-[40px] py-[20px] border-2 border-Forange font-semibold text-white text-base transition-colors duration-500 ease-in-out cursor-pointer"
            >
              <Link href={"/restaurants"}>
                Browse Restaurants
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
