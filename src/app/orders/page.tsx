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
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-orange-600 text-lg font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  // Not signed in
  if (status === "unauthenticated" || !username) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6">
            <div className="text-orange-500 text-6xl mb-4">🔒</div>
            <h3 className="text-xl font-semibold text-orange-700 mb-2">
              Authentication Required
            </h3>
            <p className="text-gray-600 mb-4">
              Please sign in to view your orders.
            </p>
            <Link
              href="/login"
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors inline-block"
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
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-orange-600 text-lg font-semibold">
            Loading orders...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-red-700 mb-2">
              An Error Occurred
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchOrders}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            🍽️ My Orders
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Track all your orders and monitor delivery status
          </p>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="transform hover:scale-105 transition-transform duration-300">
              <Card className="bg-gradient-to-r from-orange-400 to-red-400 text-white">
                <CardContent className="p-4 text-center">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{orders.length}</div>
                  <div className="text-sm opacity-90">Total Orders</div>
                </CardContent>
              </Card>
            </div>

            <div className="transform hover:scale-105 transition-transform duration-300">
              <Card className="bg-gradient-to-r from-blue-400 to-purple-400 text-white">
                <CardContent className="p-4 text-center">
                  <Package className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">
                    {orders.reduce(
                      (total, order) => total + order.snacks.length,
                      0
                    )}
                  </div>
                  <div className="text-sm opacity-90">Total Products</div>
                </CardContent>
              </Card>
            </div>

            <div className="transform hover:scale-105 transition-transform duration-300">
              <Card className="bg-gradient-to-r from-green-400 to-teal-400 text-white">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">
                    {orders
                      .reduce(
                        (total, order) =>
                          total + calculateTotalOrder(order.snacks),
                        0
                      )
                      .toFixed(2)}
                  </div>
                  <div className="text-sm opacity-90">Total Spending</div>
                </CardContent>
              </Card>
            </div>

            <div className="transform hover:scale-105 transition-transform duration-300">
              <Card className="bg-gradient-to-r from-purple-400 to-pink-400 text-white">
                <CardContent className="p-4 text-center">
                  <Star className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">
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
                  <div className="text-sm opacity-90">Average Rating</div>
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
              className="w-full transform hover:scale-[1.02] transition-all duration-300"
            >
              <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center space-x-4 space-x-reverse">
                      <div className="bg-white/20 p-2 rounded-full">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">
                          Order #{order._id.slice(-6)}
                        </CardTitle>
                        <div className="flex items-center space-x-2 space-x-reverse text-sm opacity-90">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {order.snacks.length}
                      </div>
                      <div className="text-sm text-gray-600">
                        Products Count
                      </div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {calculateTotalOrder(order.snacks).toFixed(2)} USD
                      </div>
                      <div className="text-sm text-gray-600">Order Total</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {order.snacks.reduce(
                          (total, snack) => total + snack.count,
                          0
                        )}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total Quantity
                      </div>
                    </div>
                  </div>

                  {/* Snacks Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {order.snacks.map((snack) => (
                      <div
                        key={snack._id}
                        className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-4 border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                      >
                        <div className="relative mb-3">
                          <Image
                          width={100}
                          loading="lazy"
                          height={100}
                            src={snack.img}
                            alt={snack.snack}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          {snack.discount > 0 && (
                            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                              -{snack.discount}%
                            </div>
                          )}
                        </div>

                        <h4 className="font-semibold text-gray-800 mb-2 text-lg">
                          {snack.snack}
                        </h4>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                              Price:
                            </span>
                            <span className="font-semibold text-gray-800">
                              {snack.price} USD
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                              Quantity:
                            </span>
                            <span className="font-semibold text-orange-600">
                              {snack.count}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                              Total Price:
                            </span>
                            <span className="font-semibold text-green-600">
                              {snack.PriceItem.toFixed(2)} USD
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1 space-x-reverse">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span className="text-sm text-gray-600">
                                {snack.rate}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1 space-x-reverse">
                              <Users className="w-4 h-4 text-blue-500" />
                              <span className="text-sm text-gray-600">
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
          <div className="text-center py-16">
            <div className="text-8xl mb-6">🛒</div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-4">
              No Orders Yet
            </h3>
            <p className="text-gray-500 mb-6">
              Start shopping and discover amazing restaurants!
            </p>
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg text-lg font-semibold transition-colors">
              Browse Restaurants
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
