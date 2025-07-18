import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Order from "@/models/Order"
import Snack from "@/models/Snack"

// order snacks
export const POST = async (request: NextRequest) => {
  try {
    await connect();
    
    const {pathname} = new URL (request.url);
    const p = pathname.split('/');
    const encodedUsername = p[3];
    const username = decodeURIComponent(encodedUsername);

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
        { message: "User not found"  , username },
        { status: 404 }
      );
    }

     const snackNames = snacks.map((snack: { name: string }) => snack.name);

    const newOrder = new Order({
      user: user._id,
      restaurant: restaurant._id,
      amount: total,
      snacks: snackNames,
    });

    await newOrder.save();

    // Increment numberOfUser for each snack in the order
    const snackUpdatePromises = snacks.map((snack: { _id: string }) => 
      Snack.findByIdAndUpdate(
        snack._id,
        { $inc: { numberOfUser: 1 } },
        { new: true }
      )
    );

    await Promise.all(snackUpdatePromises);

    return NextResponse.json(
      { message: "Order created successfully", orderId: newOrder._id },
      { status: 201 }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { message: "Failed to create order", error: errorMessage },
      { status: 500 }
    );
  }
};

// Get all orders made by a user
export const GET = async (request: NextRequest) => {
  try {
    await connect();
    
    const {pathname} = new URL (request.url);
    const p = pathname.split('/');
    const encodedUsername = p[3];
    const username = decodeURIComponent(encodedUsername);
    const user = await User.findOne({ name: username });
    if (!user) {
      return NextResponse.json(
        { message: "Invalid Username" , username},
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
  } catch (error) {

    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { message: "Error fetching orders", error: errorMessage },
      { status: 500 }
    );
  }
};