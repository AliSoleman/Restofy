import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";

// add new Category
export const POST = async (request: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(request.url);
    const [, , rest_name] = pathname.split("/");
    const { name, info, image } = await request.json();
    if (!name) {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 },
      );
    }
    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: "Invalid Restaurant name" },
        { status: 404 },
      );
    }

    // Check if the category already exists for this restaurant
    const existingCategory = await Category.findOne({ name, restaurant: restaurant._id });
    if (existingCategory) {
      return NextResponse.json(
        { message: "Category already exists for this restaurant" },
        { status: 409 },
      );
    }

    // Create the new category
    const newCategory = new Category({
      name,
      info,
      image,
      restaurant: restaurant._id,
    });

    await newCategory.save();

    return NextResponse.json(
      { message: "Category created successfully", category: newCategory },
      { status: 201 },
    );
  } catch (error: any) {
    console.error('Error fetching categories:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching categories', error: errorMessage },
      { status: 500 }
    );
  }
}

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
