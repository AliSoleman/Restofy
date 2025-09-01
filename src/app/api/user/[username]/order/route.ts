import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import User from "@/models/User";
import Order from "@/models/Order"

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
        { message: "User has not made any order", orders: [] },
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