import connect from "@/utils/db";
import Category from "@/models/Category";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import Restaurant from "@/models/Restaurant";

// Update a specific category by category name (PATCH)
export const PATCH = async (request: NextRequest) => {
  try {
    // Connect to the database
    await connect();

    // Extract restaurant name and category name from the URL path
    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/'); // Destructure path parts

    // Validate restaurant name and category name
    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }

    // Parse the request body for updates
    const { name, info, image } = await request.json();

    // Find the restaurant by name
    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    // Find the category by name and restaurant ID
    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }

    // Update category fields if provided in the request
    if (name) category.name = name;
    if (info) category.info = info;
    if (image) category.image = image;

    // Save the updated category
    await category.save();

    // Return the updated category
    return NextResponse.json(
      { message: 'Category updated successfully', category },
      { status: 200 }
    );
  } catch (error: unknown) {
    // Log and handle errors
    console.error('Error updating category:', error);

    // Type-safe error handling
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error updating category', error: errorMessage },
      { status: 500 }
    );
  }
};


// Delete a specific category and all associated snacks (DELETE)
export const DELETE = async (request: NextRequest) => {
  try {
    await connect();

    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/');

    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }

    // Delete all snacks associated with the category
    await Snack.deleteMany({ category: category._id });

    // Delete the category itself
    await Category.deleteOne({ _id: category._id });

    return NextResponse.json(
      { message: 'Category and associated snacks deleted successfully' },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error deleting category and snacks:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error deleting category and snacks', error: errorMessage },
      { status: 500 }
    );
  }
};

// Fetch category details and all snacks for a specific category (GET)
export const GET = async (request: NextRequest) => {
  try {
    
    await connect();

    
    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/');

    
    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }

    
    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }

    
    const snacks = await Snack.find({ category: category._id });

    return NextResponse.json(
      {
        message: 'Category and snacks fetched successfully',
        category,
        snacks,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    
    console.error('Error fetching category and snacks:', error);

    
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching category and snacks', error: errorMessage },
      { status: 500 }
    );
  }
};


