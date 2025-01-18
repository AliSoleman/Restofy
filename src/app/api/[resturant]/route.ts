/* eslint-disable */

import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Resturant from "@/models/Resturant";

// Show all categories for a specific restaurant
export const GET = async (request: NextRequest) => {
  try {
    const { pathname } = new URL(request.url);
    const pathParts = pathname.split("/");
    const rest_id = pathParts[3];
    

    // Validate restaurant ID
    if (!rest_id || !Types.ObjectId.isValid(rest_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid restaurant ID" }),
        { status: 400 }
      );
    }

    // Connect to the database
    await connect();

    // Find the restaurant
    const restaurant = await Resturant.findById(rest_id);
    if (!restaurant) {
      return new NextResponse(
        JSON.stringify({ message: "Restaurant not found" }),
        { status: 404 }
      );
    }

    // Find all categories for the restaurant
    const categories = await Category.find({ resturant: rest_id });

    // Return the list of categories
    return new NextResponse(
      JSON.stringify({ message: "Categories fetched successfully", categories }),
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return new NextResponse(
      JSON.stringify({ message: "Error fetching categories", error: error.message }),
      { status: 500 }
    );
  }
};
