import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Order from "@/models/Order"

// Add order to the database
export const POST = async (request: NextRequest, context: { params: any }) => {
  const username = context.params.username;

  try {
    await connect();

    const { rest_name, total, snacks } = await request.json();

    if (!rest_name || !total || !snacks || snacks.length === 0) {
      return NextResponse.json(
        { message: "Missing or invalid required fields: rest_name, total, or snacks" },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: "Restaurant not found" },
        { status: 404 }
      );
    }

    const user = await User.findOne({ name: username });
    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const newOrder = new Order({
      restaurant: restaurant._id,
      user: user._id,
      total,
      snacks,
    });

    await newOrder.save();

    return NextResponse.json(
      { message: "Order created successfully", orderId: newOrder._id },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("Error creating order:", error);

    // Handle errors gracefully
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { message: "Failed to create order", error: errorMessage },
      { status: 500 }
    );
  }
};
// Get all orders made by a user
export const GET = async (request: NextRequest, context: { params: any }) => {
  const username = context.params.username;

  try {
    await connect();

    const user = await User.findOne({ name: username });
    if (!user) {
      return NextResponse.json(
        { message: "Invalid Username" },
        { status: 400 }
      );
    }

    // Get all orders made by the user
    const orders = await Order.find({ user: user._id });

    if (orders.length === 0) {
      return NextResponse.json(
        { message: "User has not made any orders", orders: [] },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { message: "Orders retrieved successfully", orders },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching all orders:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { message: "Error fetching orders", error: errorMessage },
      { status: 500 }
    );
  }
};