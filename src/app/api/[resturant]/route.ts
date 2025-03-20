import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";

// Fetch all categories for a specific restaurant
export const GET = async (request: NextRequest) => {
  try {
    // Connect to the database
    await connect();

    const { pathname } = new URL(request.url);
    const restaurantName = pathname.split('/').pop(); 

    if (!restaurantName) {
      return NextResponse.json(
        { message: 'Restaurant name is required' },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.findOne({ name: restaurantName });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const categories = await Category.find({ restaurant: restaurant._id });

    return NextResponse.json(
      { message: 'Categories fetched successfully', categories },
      { status: 200 }
    );
  } catch (error: unknown) {
    
    console.error('Error fetching categories:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching categories', error: errorMessage },
      { status: 500 }
    );
  }
};
